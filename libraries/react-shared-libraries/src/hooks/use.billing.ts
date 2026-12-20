import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { useIsMounted } from "@docgpt/react/hooks/use.is.mounted";
import type { BillingInterval } from "@docgpt/react/billing/billing.config";
import type { BillingDto } from "@docgpt/react/billing/billing";
import { useMockBillingStore } from "@docgpt/react/store/billing.store";
import { toast } from "@docgpt/react/store/toast.store";

/**
 * The billing page's only source of data and actions. Today it reads a mock store.
 * Later this becomes SWR plus API calls with the same return shape, and nothing else changes.
 */
export function useBilling() {
  const router = useRouter();
  const mounted = useIsMounted();
  const billing: BillingDto | undefined = useMockBillingStore((s) => s.billing);

  const startCheckout = useCallback(
    async (planId: string, interval: BillingInterval) => {
      // Real version: POST the plan to the backend, get { type: 'redirect', url },
      // then window.location.assign(url). The provider sends the user back to /billing?status=success.
      useMockBillingStore.getState().startCheckout(planId, interval);
      router.push("/billing?status=success");
    },
    [router],
  );

  const changePlan = useCallback(
    async (planId: string, interval: BillingInterval) => {
      useMockBillingStore.getState().changePlan(planId, interval);
    },
    [],
  );

  const cancel = useCallback(async () => {
    useMockBillingStore.getState().setCancelAtPeriodEnd(true);
  }, []);

  const resume = useCallback(async () => {
    useMockBillingStore.getState().setCancelAtPeriodEnd(false);
  }, []);

  const openPaymentPortal = useCallback(async () => {
    // Real version: ask the backend for the provider's customer-portal link, then redirect to it.
    toast.show("The payment portal is not connected yet.");
  }, []);

  /** Ask the backend for the latest billing state. */
  const refresh = useCallback(async () => {
    useMockBillingStore.getState().poll();
  }, []);

  return {
    billing,
    isLoading: !mounted,
    startCheckout,
    changePlan,
    cancel,
    resume,
    openPaymentPortal,
    refresh,
  };
}
