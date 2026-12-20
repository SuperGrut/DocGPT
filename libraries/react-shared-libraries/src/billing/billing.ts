import {
  DEFAULT_CURRENCY,
  INVOICE_STATUS,
  PLANS,
  SUBSCRIPTION_STATUS,
  USAGE_LABELS,
  YEARLY_DISCOUNT_PERCENT,
  type BillingInterval,
  type PlanConfig,
  type StatusTone,
} from "@docgpt/react/billing/billing.config";

/* ---------- What the backend sends (shapes are placeholders until the endpoints exist) ---------- */

export interface SubscriptionDto {
  planId: string;
  interval: BillingInterval;
  status: string;
  trialEndsAt?: string | null;
  currentPeriodEnd?: string | null;
  cancelAtPeriodEnd?: boolean;
}

export interface UsageItemDto {
  key: string;
  used: number;
  /** null = unlimited */
  limit: number | null;
}

export interface InvoiceDto {
  id: string;
  /** ISO date */
  date: string;
  description: string;
  /** Major units, e.g. 29 for $29. */
  amount: number;
  currency: string;
  status: string;
  receiptUrl?: string | null;
}

export interface BillingDto {
  subscription: SubscriptionDto | null;
  /** Detected by the backend from the user's IP. */
  currency: string;
  /** False once the user has used their free trial. */
  trialEligible: boolean;
  usage: UsageItemDto[];
  invoices: InvoiceDto[];
}

/**
 * What the "create checkout" endpoint should return, for every provider.
 * The browser then does window.location.assign(url).
 */
export interface CheckoutResult {
  type: "redirect";
  url: string;
}

/* ---------- Formatting. Fixed locales, so server and browser render identical text. ---------- */

const LOCALES: Record<string, string> = { INR: "en-IN" };
const numberFormat = new Intl.NumberFormat("en-US");

export function formatMoney(amount: number, currency: string): string {
  try {
    return new Intl.NumberFormat(LOCALES[currency] ?? "en-US", {
      style: "currency",
      currency,
      minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${currency} ${amount}`;
  }
}

export function formatDate(iso: string | null | undefined): string | undefined {
  if (!iso) return undefined;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return undefined;
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

/* ---------- Prices ---------- */

export interface PlanPrice {
  currency: string;
  perMonth: number;
  /** What is charged each period: the monthly price, or the yearly total. */
  total: number;
  interval: BillingInterval;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

export function findPlan(id: string): PlanConfig | undefined {
  return PLANS.find((p) => p.id === id);
}

export function getPlanPrice(
  plan: PlanConfig,
  interval: BillingInterval,
  currency: string,
): PlanPrice {
  const resolved = currency in plan.monthly ? currency : DEFAULT_CURRENCY;
  const monthly = plan.monthly[resolved] ?? 0;
  if (interval === "month")
    return { currency: resolved, perMonth: monthly, total: monthly, interval };
  const total = round2(monthly * 12 * (1 - YEARLY_DISCOUNT_PERCENT / 100));
  return { currency: resolved, perMonth: round2(total / 12), total, interval };
}

/* ---------- What the billing page shows ---------- */

export type SubscriptionState =
  "trialing" | "active" | "past_due" | "canceled" | "unknown";

export interface BillingNotice {
  tone: "info" | "warning" | "error";
  title: string;
  body: string;
}

export interface BillingView {
  /** choose = pick a plan. manage = the user has a plan. */
  mode: "choose" | "manage";
  state: SubscriptionState | "none";
  plan?: PlanConfig;
  planName?: string;
  interval?: BillingInterval;
  statusLabel?: string;
  statusTone?: StatusTone;
  /** For example "Renews Jan 20, 2027". */
  periodLine?: string;
  /** Formatted end of the current period, for messages. */
  periodEndText?: string;
  /** Cancellation is scheduled: access continues until the period ends. */
  cancelScheduled: boolean;
  canCancel: boolean;
  notice?: BillingNotice;
}

function stateOf(status: string): SubscriptionState {
  switch (status) {
    case SUBSCRIPTION_STATUS.trialing:
      return "trialing";
    case SUBSCRIPTION_STATUS.active:
      return "active";
    case SUBSCRIPTION_STATUS.pastDue:
      return "past_due";
    case SUBSCRIPTION_STATUS.canceled:
      return "canceled";
    default:
      return "unknown";
  }
}

export function deriveBillingView(billing: BillingDto): BillingView {
  const sub = billing.subscription;
  if (!sub)
    return {
      mode: "choose",
      state: "none",
      cancelScheduled: false,
      canCancel: false,
    };

  const state = stateOf(sub.status);
  const plan = findPlan(sub.planId);
  const planName = plan?.name ?? sub.planId;
  const periodEndText = formatDate(sub.currentPeriodEnd);
  const trialEndText = formatDate(sub.trialEndsAt) ?? periodEndText;
  const running = state === "trialing" || state === "active";
  const cancelScheduled = running && !!sub.cancelAtPeriodEnd;

  // A canceled subscription has ended, so the user needs to choose a plan again.
  if (state === "canceled") {
    return {
      mode: "choose",
      state,
      plan,
      planName,
      interval: sub.interval,
      cancelScheduled: false,
      canCancel: false,
      notice: {
        tone: "info",
        title: periodEndText
          ? `Your plan ended on ${periodEndText}`
          : "Your plan has ended",
        body: "Choose a plan to keep using DocGPT.",
      },
    };
  }

  let statusLabel = "Status unavailable";
  let statusTone: StatusTone = "neutral";
  let periodLine: string | undefined;
  let notice: BillingNotice | undefined;

  if (state === "trialing") {
    statusLabel = "Free trial";
    statusTone = "brand";
    periodLine = cancelScheduled
      ? trialEndText && `Access ends ${trialEndText}`
      : trialEndText && `Trial ends ${trialEndText}`;
  } else if (state === "active") {
    statusLabel = "Active";
    statusTone = "success";
    periodLine = cancelScheduled
      ? periodEndText && `Access ends ${periodEndText}`
      : periodEndText && `Renews ${periodEndText}`;
  } else if (state === "past_due") {
    statusLabel = "Payment failed";
    statusTone = "danger";
    notice = {
      tone: "error",
      title: "Your last payment failed",
      body: "Update your payment method to keep your plan active.",
    };
  }

  if (cancelScheduled) {
    const end = state === "trialing" ? trialEndText : periodEndText;
    notice = {
      tone: "info",
      title: end ? `Your plan will end on ${end}` : "Your plan will end soon",
      body: "You keep full access until then. Resume before it ends to keep your plan.",
    };
  }

  return {
    mode: "manage",
    state,
    plan,
    planName,
    interval: sub.interval,
    statusLabel,
    statusTone,
    periodLine: periodLine || undefined,
    periodEndText: state === "trialing" ? trialEndText : periodEndText,
    cancelScheduled,
    canCancel: running && !cancelScheduled,
    notice,
  };
}

export function describeUsage(item: UsageItemDto) {
  const config = USAGE_LABELS[item.key];
  const label =
    config?.label ??
    item.key.replace(/[_-]+/g, " ").replace(/^\w/, (c) => c.toUpperCase());
  const unit = config?.unit ? ` ${config.unit}` : "";

  if (item.limit === null) {
    return {
      label,
      text: `${numberFormat.format(item.used)}${unit} used · Unlimited`,
      percent: null,
    };
  }
  const percent =
    item.limit > 0
      ? Math.min(100, Math.round((item.used / item.limit) * 100))
      : 100;
  return {
    label,
    text: `${numberFormat.format(item.used)} of ${numberFormat.format(item.limit)}${unit}`,
    percent,
  };
}

export function describeInvoiceStatus(status: string): {
  label: string;
  tone: StatusTone;
} {
  return INVOICE_STATUS[status] ?? { label: status, tone: "neutral" };
}
