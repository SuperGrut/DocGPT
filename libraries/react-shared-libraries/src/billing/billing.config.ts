/**
 * Everything about the offer and the backend's billing names lives here.
 * Items marked PLACEHOLDER are guesses. Replace them with the real values.
 */

export type PlanId = "standard" | "pro";
export type BillingInterval = "month" | "year";
export type StatusTone = "neutral" | "brand" | "success" | "warning" | "danger";

/** Free trial length shown in the UI. Display only: the provider's trial setting must match. */
export const TRIAL_DAYS = 7;

/** Percent off when paying yearly. Display only: the yearly price at the provider must match. */
export const YEARLY_DISCOUNT_PERCENT = 10;

/** Used when the user's currency has no price below. */
export const DEFAULT_CURRENCY = "USD";

// PLACEHOLDER
export const SUPPORT_EMAIL = "support@example.com";

export interface PlanConfig {
  id: PlanId;
  name: string;
  tagline: string;
  /**
   * Monthly price per currency, in major units (19 = $19). Add an `INR` entry here when
   * Indian pricing is decided. Until then Indian users see the USD price.
   */
  monthly: Record<string, number>;
  recommended?: boolean;
  /** PLACEHOLDER: replace the numbers with the real quotas of each plan. */
  features: string[];
}

export const PLANS: ReadonlyArray<PlanConfig> = [
  {
    id: "standard",
    name: "Standard",
    tagline: "For everyday document questions",
    monthly: { USD: 19 },
    features: [
      "Up to 50 documents",
      "500 questions per month",
      "Files up to 25 MB",
      "PDF, Word, Excel, PowerPoint and text",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    tagline: "For heavier use and bigger files",
    monthly: { USD: 29 },
    recommended: true,
    features: [
      "Up to 250 documents",
      "3,000 questions per month",
      "Files up to 100 MB",
      "Everything in Standard",
      "Priority processing",
    ],
  },
];

// Subscription `status` values from the backend. PLACEHOLDERS.
export const SUBSCRIPTION_STATUS = {
  trialing: "TRIALING",
  active: "ACTIVE",
  pastDue: "PAST_DUE",
  canceled: "CANCELED",
} as const;

// Invoice `status` values from the backend. PLACEHOLDERS. Unknown values show as-is.
export const INVOICE_STATUS: Record<
  string,
  { label: string; tone: StatusTone }
> = {
  PAID: { label: "Paid", tone: "success" },
  PENDING: { label: "Pending", tone: "warning" },
  FAILED: { label: "Failed", tone: "danger" },
  REFUNDED: { label: "Refunded", tone: "neutral" },
};

// Keys of the `usage` items from the backend and how to label them. PLACEHOLDERS.
export const USAGE_LABELS: Record<string, { label: string; unit?: string }> = {
  documents: { label: "Documents" },
  questions: { label: "Questions this month" },
};

/** After checkout, how often to ask the backend whether the payment was confirmed, and when to give up. */
export const CONFIRM_POLL_MS = 2_000;
export const CONFIRM_TIMEOUT_MS = 60_000;
