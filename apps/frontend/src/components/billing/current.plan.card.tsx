import { Badge } from '@docgpt/react/form/badge';
import { Button } from '@docgpt/react/form/button.1';
import { formatMoney, getPlanPrice, type BillingView } from '@docgpt/react/billing/billing';

export interface CurrentPlanCardProps {
    view: BillingView;
    currency: string;
    resuming: boolean;
    onCancel: () => void;
    onResume: () => void;
    onManagePayment: () => void;
}

export function CurrentPlanCard({
    view,
    currency,
    resuming,
    onCancel,
    onResume,
    onManagePayment,
}: CurrentPlanCardProps) {
    let priceLine: string | undefined;
    if (view.plan && view.interval) {
        const price = getPlanPrice(view.plan, view.interval, currency);
        priceLine = `${formatMoney(price.total, price.currency)} per ${view.interval === 'year' ? 'year' : 'month'}`;
    }

    return (
        <section
            aria-labelledby="current-plan-heading"
            className="rounded-lg border border-line bg-surface p-5"
        >
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex flex-col gap-1.5">
                    <h2 id="current-plan-heading" className="text-small font-medium text-fg-3">
                        Current plan
                    </h2>
                    <div className="flex items-center gap-2.5">
                        <span className="text-xl font-semibold text-fg">{view.planName}</span>
                        {view.statusLabel && <Badge tone={view.statusTone}>{view.statusLabel}</Badge>}
                    </div>
                    {priceLine && <p className="text-ui text-fg-3">{priceLine}</p>}
                    {view.periodLine && <p className="text-ui text-fg-2">{view.periodLine}</p>}
                </div>

                <div className="flex flex-wrap gap-2">
                    <Button variant="secondary" onClick={onManagePayment}>
                        Manage payment method
                    </Button>
                    {view.cancelScheduled ? (
                        <Button loading={resuming} onClick={onResume}>
                            Resume plan
                        </Button>
                    ) : view.canCancel ? (
                        <Button variant="danger" onClick={onCancel}>
                            Cancel plan
                        </Button>
                    ) : null}
                </div>
            </div>
        </section>
    );
}