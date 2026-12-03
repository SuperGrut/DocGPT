import { proxyActivities } from "@temporalio/workflow";

import type { MaintenanceActivities } from "../activities/maintenance.activities";

// Runs on the maintenance queue, which is also the workflow's own queue.
const m = proxyActivities<MaintenanceActivities["maintenance"]>({
  startToCloseTimeout: "30 minutes",
  retry: { maximumAttempts: 2 },
});

export async function sweepIngestion() {
  return m.sweepPendingIngestion();
}

export async function reconcileBilling() {
  return m.reconcileBilling();
}
