import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import {
  ScheduleAlreadyRunning,
  ScheduleNotFoundError,
} from "@temporalio/client";
import type { ScheduleSpec } from "@temporalio/client";

import { TemporalClientService } from "@docgpt/nestjs-libraries/temporal/temporal.client";
import {
  TASK_QUEUES,
  WORKFLOWS,
} from "@docgpt/nestjs-libraries/temporal/temporal.constants";

/** Periodic jobs live in Temporal Schedules instead of cron. Idempotent: safe to run on every boot. */
@Injectable()
export class SchedulesService {
  constructor(
    private readonly temporal: TemporalClientService,
    private readonly config: ConfigService,
  ) {}

  async ensure(): Promise<void> {
    await this.upsert(
      "ingestion-sweeper",
      WORKFLOWS.sweepIngestion,
      { intervals: [{ every: "10 minutes" }] },
      true,
    );
    await this.upsert(
      "billing-reconcile",
      WORKFLOWS.reconcileBilling,
      { cronExpressions: ["0 3 * * *"] }, // 03:00 UTC
      this.config.get<string>("BILLING_ENABLED") === "true",
    );
  }

  private async upsert(
    id: string,
    workflowType: string,
    spec: ScheduleSpec,
    enabled: boolean,
  ) {
    const client = await this.temporal.client();

    if (!enabled) {
      await client.schedule
        .getHandle(id)
        .delete()
        .catch((e) => {
          if (!(e instanceof ScheduleNotFoundError)) throw e;
        });
      return;
    }

    try {
      await client.schedule.create({
        scheduleId: id,
        spec,
        action: {
          type: "startWorkflow",
          workflowType,
          taskQueue: TASK_QUEUES.maintenance,
          args: [],
        },
      });
    } catch (e) {
      if (!(e instanceof ScheduleAlreadyRunning)) throw e;
      await client.schedule.getHandle(id).update((prev) => ({ ...prev, spec })); // pick up changed timings
    }
  }
}
