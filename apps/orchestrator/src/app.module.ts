import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";

import { TemporalModule } from "@docgpt/nestjs-libraries/temporal/temporal.module";
// Adjust these imports to your project: each module must export its service.
import { BillingCoreModule } from "@docgpt/nestjs-libraries/billing/billing.module";
import { ChunkerModule } from "@docgpt/nestjs-libraries/chunker/chunker.module";
import { ContextualizerModule } from "@docgpt/nestjs-libraries/contextualizer/contextualizer.module";
import { EmbedderModule } from "@docgpt/nestjs-libraries/embedder/embedder.module";
import { LoaderModule } from "@docgpt/nestjs-libraries/loader/loader.module";
import { PrismaModule } from "@docgpt/nestjs-libraries/database/prisma/prisma.module";
import { StorageModule } from "@docgpt/nestjs-libraries/storage/storage.module";

import { ActivitiesRegistry } from "./activities/activities.registry";
import { IngestionRepository } from "./ingestion.repository";
import { SchedulesService } from "./schedules.service";
import { WorkerService } from "./worker.service";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    StorageModule,
    LoaderModule,
    ChunkerModule,
    ContextualizerModule,
    EmbedderModule,
    BillingCoreModule, // entitlements (loader page limits) and the reconciler, without the HTTP controllers
    TemporalModule,
  ],
  providers: [
    IngestionRepository,
    ActivitiesRegistry,
    SchedulesService,
    WorkerService,
  ],
})
export class OrchestratorModule {}
