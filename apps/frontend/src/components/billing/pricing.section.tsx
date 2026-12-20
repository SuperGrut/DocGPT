'use client';

import { useState } from 'react';
import { IntervalToggle } from '@docgpt/frontend/components/billing/interval.toggle';
import { PlanCard } from '@docgpt/frontend/components/billing/plan.card';
import { PLANS, type BillingInterval } from '@docgpt/react/billing/billing.config';

export interface PricingSectionProps {
    currency: string;
    trialEligible: boolean;
    /** The user's current plan, if they have one. */
    current: { planId: string; interval: BillingInterval } | null;
    /** Id of the plan whose checkout is starting. */
    busyPlanId: string | null;
    onSelect: (planId: string, interval: BillingInterval) => void;
}

export function PricingSection({
    currency,
    trialEligible,
    current,
    busyPlanId,
    onSelect,
}: PricingSectionProps) {
    const [period, setPeriod] = useState<BillingInterval>(current?.interval ?? 'month');

    return (
        <div className="flex flex-col gap-5">
            <IntervalToggle value={period} onChange={setPeriod} />
            <div className="grid gap-4 min-[720px]:grid-cols-2">
                {PLANS.map((plan) => (
                    <PlanCard
                        key={plan.id}
                        plan={plan}
                        interval={period}
                        currency={currency}
                        trialEligible={trialEligible}
                        current={current?.planId === plan.id && current.interval === period}
                        switching={current !== null}
                        loading={busyPlanId === plan.id}
                        disabled={busyPlanId !== null}
                        onSelect={() => onSelect(plan.id, period)}
                    />
                ))}
            </div>
        </div>
    );
}