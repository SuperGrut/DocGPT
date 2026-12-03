import {
  Injectable,
  Logger,
  OnApplicationBootstrap,
  OnModuleDestroy,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import {
  NativeConnection,
  Worker,
  bundleWorkflowCode,
} from "@temporalio/worker";
import { Server, createServer } from "node:http";

import {
  connectionOptions,
  temporalSettings,
} from "@docgpt/nestjs-libraries/temporal/temporal.config";
import { TASK_QUEUES } from "@docgpt/nestjs-libraries/temporal/temporal.constants";

import { ActivitiesRegistry } from "./activities/activities.registry";
import { SchedulesService } from "./schedules.service";

@Injectable()
export class WorkerService implements OnApplicationBootstrap, OnModuleDestroy {
  private readonly logger = new Logger(WorkerService.name);
  private connection?: NativeConnection;
  private workers: Worker[] = [];
  private runs: Promise<void>[] = [];
  private health?: Server;

  constructor(
    private readonly config: ConfigService,
    private readonly registry: ActivitiesRegistry,
    private readonly schedules: SchedulesService,
  ) {}

  async onApplicationBootstrap() {
    const s = temporalSettings(this.config);
    const connection = await NativeConnection.connect(connectionOptions(s));
    this.connection = connection;

    // Bundle the workflow code once and share it. Needs the build to output ./workflows next to this file.
    const workflowBundle = await bundleWorkflowCode({
      workflowsPath: require.resolve("./workflows"),
    });

    const n = (key: string, fallback: number) =>
      Number(this.config.get(key) ?? fallback);
    const shutdownGraceTime = "30 seconds"; // lets running activities finish on deploy

    this.workers = await Promise.all([
      Worker.create({
        connection,
        namespace: s.namespace,
        taskQueue: TASK_QUEUES.light,
        workflowBundle,
        activities: this.registry.ingestion.light,
        maxConcurrentActivityTaskExecutions: n("INGEST_LIGHT_CONCURRENCY", 4),
        shutdownGraceTime,
      }),
      Worker.create({
        // Activities only: the LLM queue is the backpressure for external APIs, so keep it small.
        connection,
        namespace: s.namespace,
        taskQueue: TASK_QUEUES.llm,
        activities: this.registry.ingestion.llm,
        maxConcurrentActivityTaskExecutions: n("INGEST_LLM_CONCURRENCY", 4),
        shutdownGraceTime,
      }),
      Worker.create({
        connection,
        namespace: s.namespace,
        taskQueue: TASK_QUEUES.maintenance,
        workflowBundle,
        activities: this.registry.maintenance.maintenance,
        maxConcurrentActivityTaskExecutions: n("MAINTENANCE_CONCURRENCY", 2),
        shutdownGraceTime,
      }),
    ]);

    this.runs = this.workers.map((worker) =>
      worker.run().catch((e: Error) => {
        this.logger.error(`Worker crashed: ${e.message}`, e.stack);
        process.exit(1); // let the supervisor (Docker, systemd) restart the whole process
      }),
    );

    await this.schedules
      .ensure()
      .catch((e: Error) =>
        this.logger.error(`Could not set up schedules: ${e.message}`),
      );

    this.startHealthServer();
    this.logger.log(
      `Workers running on: ${Object.values(TASK_QUEUES).join(", ")}`,
    );
  }

  /** Stops polling, then waits for in-flight activities (up to the grace time). */
  async onModuleDestroy() {
    for (const worker of this.workers) {
      try {
        worker.shutdown();
      } catch {
        /* already shutting down: Temporal also handles SIGTERM itself */
      }
    }
    await Promise.allSettled(this.runs);
    await this.connection?.close();
    this.health?.close();
  }

  private startHealthServer() {
    const port = Number(this.config.get("ORCHESTRATOR_HEALTH_PORT") ?? 0);
    if (!port) return;

    this.health = createServer((_req, res) => {
      const ok =
        this.workers.length > 0 &&
        this.workers.every((w) => w.getState() === "RUNNING");
      res.writeHead(ok ? 200 : 503, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ status: ok ? "ok" : "unavailable" }));
    }).listen(port);
  }
}
