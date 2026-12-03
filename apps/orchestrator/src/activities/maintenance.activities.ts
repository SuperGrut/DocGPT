import type { IngestionTrigger } from "@docgpt/nestjs-libraries/temporal/ingestion.trigger";

import type { IngestionRepository } from "../ingestion.repository";
import { guard } from "./activity-helpers";

export interface MaintenanceDeps {
  repo: Pick<IngestionRepository, "findStuckPending" | "failStaleProcessing">;
  trigger: IngestionTrigger;
  billing: { reconcileAll(): Promise<{ checked: number; failed: number }> };
  pendingMinutes: number;
  staleProcessingHours: number;
}

export function createMaintenanceActivities(d: MaintenanceDeps) {
  return {
    maintenance: {
      /** Starts ingestion for documents whose start was lost, and fails ones whose workflow died. */
      sweepPendingIngestion: guard(async () => {
        const stuck = await d.repo.findStuckPending(
          new Date(Date.now() - d.pendingMinutes * 60_000),
          100,
        );
        for (const id of stuck) await d.trigger.start(id); // a no-op if it is already running

        const failed = await d.repo.failStaleProcessing(
          new Date(Date.now() - d.staleProcessingHours * 3_600_000),
        );
        return { started: stuck.length, failed };
      }),

      reconcileBilling: guard(() => d.billing.reconcileAll()),
    },
  };
}

export type MaintenanceActivities = ReturnType<
  typeof createMaintenanceActivities
>;
