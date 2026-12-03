import { Global, Module } from "@nestjs/common";

import {
  IngestionTrigger,
  TemporalIngestionTrigger,
} from "./ingestion.trigger";
import { TemporalClientService } from "./temporal.client";

@Global()
@Module({
  providers: [
    TemporalClientService,
    { provide: IngestionTrigger, useClass: TemporalIngestionTrigger },
  ],
  exports: [TemporalClientService, IngestionTrigger],
})
export class TemporalModule {}
