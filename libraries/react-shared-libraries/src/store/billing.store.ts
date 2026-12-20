import { create } from "zustand";
import {
  SUBSCRIPTION_STATUS,
  TRIAL_DAYS,
  type BillingInterval,
} from "@docgpt/react/billing/billing.config";
import type {
  BillingDto,
  InvoiceDto,
  UsageItemDto,
} from "@docgpt/react/billing/billing";

/** 'none' = a new user who must choose a plan. 'active' = already subscribed, to see the manage view. */
const MOCK_START: "none" | "active" = "none";

const DAY = 86_400_000;
const iso = (offsetMs: number) => new Date(Date.now() + offsetMs).toISOString();

const USAGE: UsageItemDto[] = [
  { key: "documents", used: 12, limit: 50 },
  { key: "questions", used: 84, limit: 500 },
];

const INVOICES: InvoiceDto[] = [
  {
    id: "inv_2",
    date: iso(-18 * DAY),
    description: "Standard plan, monthly",
    amount: 19,
    currency: "USD",
    status: "PAID",
    receiptUrl: null,
  },
  {
    id: "inv_1",
    date: iso(-48 * DAY),
    description: "Standard plan, monthly",
    amount: 19,
    currency: "USD",
    status: "PAID",
    receiptUrl: null,
  },
];

function initial(): BillingDto {
  if (MOCK_START === "active") {
    return {
      currency: "USD",
      trialEligible: false,
      subscription: {
        planId: "standard",
        interval: "month",
        status: SUBSCRIPTION_STATUS.active,
        trialEndsAt: null,
        currentPeriodEnd: iso(12 * DAY),
        cancelAtPeriodEnd: false,
      },
      usage: USAGE,
      invoices: INVOICES,
    };
  }
  return {
    currency: "USD",
    trialEligible: true,
    subscription: null,
    usage: USAGE.map((u) => ({ ...u, used: 0 })),
    invoices: [],
  };
}

interface MockBillingState {
  billing: BillingDto;
  pending: { planId: string; interval: BillingInterval } | null;
  polls: number;
  startCheckout: (planId: string, interval: BillingInterval) => void;
  /** Stands in for asking the backend. The payment "confirms" on the third check. */
  poll: () => void;
  changePlan: (planId: string, interval: BillingInterval) => void;
  setCancelAtPeriodEnd: (value: boolean) => void;
}

export const useMockBillingStore = create<MockBillingState>()((set) => ({
  billing: initial(),
  pending: null,
  polls: 0,
  startCheckout: (planId, interval) =>
    set({ pending: { planId, interval }, polls: 0 }),
  poll: () =>
    set((s) => {
      if (!s.pending) return s;
      const polls = s.polls + 1;
      if (polls < 3) return { polls };
      const trial = s.billing.trialEligible;
      return {
        polls,
        pending: null,
        billing: {
          ...s.billing,
          trialEligible: false,
          subscription: {
            planId: s.pending.planId,
            interval: s.pending.interval,
            status: trial
              ? SUBSCRIPTION_STATUS.trialing
              : SUBSCRIPTION_STATUS.active,
            trialEndsAt: trial ? iso(TRIAL_DAYS * DAY) : null,
            currentPeriodEnd: iso((trial ? TRIAL_DAYS : 30) * DAY),
            cancelAtPeriodEnd: false,
          },
        },
      };
    }),
  changePlan: (planId, interval) =>
    set((s) =>
      s.billing.subscription
        ? {
            billing: {
              ...s.billing,
              subscription: { ...s.billing.subscription, planId, interval },
            },
          }
        : s,
    ),
  setCancelAtPeriodEnd: (value) =>
    set((s) =>
      s.billing.subscription
        ? {
            billing: {
              ...s.billing,
              subscription: {
                ...s.billing.subscription,
                cancelAtPeriodEnd: value,
              },
            },
          }
        : s,
    ),
}));
