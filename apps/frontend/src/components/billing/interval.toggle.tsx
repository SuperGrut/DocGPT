'use client';

import { useId } from 'react';
import {
    YEARLY_DISCOUNT_PERCENT,
    type BillingInterval,
} from '@docgpt/react/billing/billing.config';

const OPTIONS: ReadonlyArray<{ id: BillingInterval; label: string; note?: string }> = [
    { id: 'month', label: 'Monthly' },
    { id: 'year', label: 'Yearly', note: `Save ${YEARLY_DISCOUNT_PERCENT}%` },
];

/** Built on native radio inputs, so arrow keys and screen readers work without extra code. */
export function IntervalToggle({
    value,
    onChange,
}: {
    value: BillingInterval;
    onChange: (value: BillingInterval) => void;
}) {
    const name = useId();
    return (
        <div
            role="radiogroup"
            aria-label="Billing period"
            className="inline-flex rounded-md border border-line bg-panel p-0.5"
        >
            {OPTIONS.map((option) => (
                <label key={option.id} className="relative">
                    <input
                        type="radio"
                        name={name}
                        value={option.id}
                        checked={value === option.id}
                        onChange={() => onChange(option.id)}
                        className="peer sr-only"
                    />
                    <span className="flex h-7 cursor-pointer items-center gap-2 rounded-sm px-3 text-ui text-fg-2 transition-colors hover:text-fg peer-checked:bg-active peer-checked:text-fg peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--focus-ring)]">
                        {option.label}
                        {option.note && <span className="text-small text-success">{option.note}</span>}
                    </span>
                </label>
            ))}
        </div>
    );
}