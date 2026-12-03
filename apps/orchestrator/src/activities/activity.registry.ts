import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

import { IngestionTrigger } from "@docgpt/nestjs-libraries/temporal/ingestion.trigger";
// Adjust these paths to your project.
import { BillingReconciler } from "@docgpt/nestjs-libraries/billing/reconciliation/billing-reconciler.service";
import { ChunkerService } from "@docgpt/nestjs-libraries/chunker/chunker.service";
import { ContextualizerService } from "@docgpt/nestjs-libraries/contextualizer/contextualizer.service";
import { EmbedderService } from "@docgpt/nestjs-libraries/embedder/embedder.service";
import { LoaderService } from "@docgpt/nestjs-libraries/loader/loader.service";

import { IngestionRepository } from "../ingestion.repository";
import { createIngestionActivities } from "./ingestion.activities";
import { createMaintenanceActivities } from "./maintenance.activities";

/** Builds the activity objects from Nest providers, so activities get normal dependency injection. */
@Injectable()
export class ActivitiesRegistry {
  readonly ingestion: ReturnType<typeof createIngestionActivities>;
  readonly maintenance: ReturnType<typeof createMaintenanceActivities>;

  constructor(
    loader: LoaderService,
    chunker: ChunkerService,
    contextualizer: ContextualizerService,
    embedder: EmbedderService,
    billing: BillingReconciler,
    repo: IngestionRepository,
    trigger: IngestionTrigger,
    config: ConfigService,
  ) {
    this.ingestion = createIngestionActivities({
      loader,
      chunker,
      contextualizer,
      embedder,
      repo,
    });
    this.maintenance = createMaintenanceActivities({
      repo,
      trigger,
      billing,
      pendingMinutes: Number(config.get("INGEST_PENDING_SWEEP_MINUTES") ?? 10),
      staleProcessingHours: Number(
        config.get("INGEST_STALE_PROCESSING_HOURS") ?? 12,
      ),
    });
  }
}
