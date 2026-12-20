import clsx from 'clsx';
import { Badge } from '@docgpt/react/form/badge';
import { Button } from '@docgpt/react/form/button.1';
import { CheckIcon } from '@docgpt/react/form/icons';
import { formatMoney, getPlanPrice } from '@docgpt/react/billing/billing';
import {
    TRIAL_DAYS,
    type BillingInterval,
    type PlanConfig,
} from '@docgpt/react/billing/billing.config';

export interface PlanCardProps {
    plan: PlanConfig;
    interval: BillingInterval;
    currency: string;
    /** The user can still start a free trial. */
    trialEligible: boolean;
    /** This is the user's current plan and billing period. */
    current: boolean;
    /** The user already has a plan, so the button switches plans instead of subscribing. */
    switching: boolean;
    loading: boolean;
    disabled: boolean;
    onSelect: () => void;
}

export function PlanCard({
    plan,
    interval,
    currency,
    trialEligible,
    current,
    switching,
    loading,
    disabled,
    onSelect,
}: PlanCardProps) {
    const price = getPlanPrice(plan, interval, currency);
    const headingId = `plan-${plan.id}`;

    const ctaLabel = current
        ? 'Current plan'
        : switching
            ? `Switch to ${plan.name}`
            : trialEligible
                ? `Start ${TRIAL_DAYS}-day free trial`
                : `Choose ${plan.name}`;

    return (
        <article
            aria-labelledby={headingId}
            className={clsx(
                'flex flex-col gap-5 rounded-lg border bg-surface p-5',
                plan.recommended ? 'border-brand' : 'border-line',
            )}
        >
            <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                    <h3 id={headingId} className="text-chat font-medium text-fg">
                        {plan.name}
                    </h3>
                    {plan.recommended && <Badge tone="brand">Recommended</Badge>}
                </div>
                <p className="text-ui text-fg-3">{plan.tagline}</p>
            </div>

            <div className="flex flex-col gap-0.5">
                <p className="flex items-baseline gap-1.5">
                    <span className="text-[32px] font-semibold leading-none tracking-tight text-fg">
                        {formatMoney(price.perMonth, price.currency)}
                    </span>
                    <span className="text-ui text-fg-3">per month</span>
                </p>
                <p className="text-small text-fg-3">
                    {interval === 'year'
                        ? `Billed ${formatMoney(price.total, price.currency)} per year`
                        : 'Billed monthly'}
                </p>
            </div>

            <Button
                variant={plan.recommended && !current ? 'primary' : 'secondary'}
                size="lg"
                fullWidth
                loading={loading}
                disabled={disabled || current}
                onClick={onSelect}
            >
                {ctaLabel}
            </Button>

            <ul className="flex flex-col gap-2.5">
                {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5 text-ui text-fg-2">
                        <CheckIcon className="mt-0.5 shrink-0 text-fg-3" />
                        {feature}
                    </li>
                ))}
            </ul>
        </article>
    );
}