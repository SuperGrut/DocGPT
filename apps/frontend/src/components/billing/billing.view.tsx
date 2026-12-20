'use client';

import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { CurrentPlanCard } from '@docgpt/frontend/components/billing/current.plan.card';
import { InvoiceList } from '@docgpt/frontend/components/billing/invoice.list';
import { PaymentConfirmation } from '@docgpt/frontend/components/billing/payment.confirmation';
import { PricingSection } from '@docgpt/frontend/components/billing/pricing.section';
import { UsageMeters } from '@docgpt/frontend/components/billing/usage.meter';
import { SidebarToggle } from '@docgpt/frontend/components/layout/sidebar.toggle';
import { Alert } from '@docgpt/react/form/alert';
import { Button } from '@docgpt/react/form/button.1';
import { ConfirmDialog } from '@docgpt/react/form/confirm.dialog';
import { Skeleton } from '@docgpt/react/form/skelaton';
import { useBilling } from '@docgpt/react/hooks/use.billing';
import {
    deriveBillingView,
    findPlan,
    formatMoney,
    getPlanPrice,
} from '@docgpt/react/billing/billing';
import { TRIAL_DAYS, type BillingInterval } from '@docgpt/react/billing/billing.config';
import { toast } from '@docgpt/react/store/toast.store';

function Section({ title, children }: { title: string; children: ReactNode }) {
    return (
        <section className="flex flex-col gap-4">
            <h2 className="text-chat font-medium text-fg">{title}</h2>
            {children}
        </section>
    );
}

interface Selection {
    planId: string;
    interval: BillingInterval;
}

/** `status` comes from the provider's return URL: ?status=success or ?status=cancelled. */
export function BillingView({ status }: { status?: string }) {
    const { billing, isLoading, startCheckout, changePlan, cancel, resume, openPaymentPortal } =
        useBilling();
    const view = useMemo(() => (billing ? deriveBillingView(billing) : null), [billing]);

    const [busyPlanId, setBusyPlanId] = useState<string | null>(null);
    const [resuming, setResuming] = useState(false);
    const [cancelOpen, setCancelOpen] = useState(false);
    const [switchOpen, setSwitchOpen] = useState(false);
    // Kept after the dialog closes, so its text doesn't change while it is closing.
    const [switchTarget, setSwitchTarget] = useState<Selection | null>(null);

    // Coming back to this page with the browser's Back button must not leave a button stuck loading.
    useEffect(() => {
        const onPageShow = (e: PageTransitionEvent) => {
            if (e.persisted) setBusyPlanId(null);
        };
        window.addEventListener('pageshow', onPageShow);
        return () => window.removeEventListener('pageshow', onPageShow);
    }, []);

    const handleSelect = async (planId: string, interval: BillingInterval) => {
        if (view?.mode === 'manage') {
            setSwitchTarget({ planId, interval });
            setSwitchOpen(true);
            return;
        }
        setBusyPlanId(planId);
        try {
            await startCheckout(planId, interval);
        } catch {
            toast.error("We couldn't start checkout. Please try again.");
            setBusyPlanId(null);
        }
    };

    const handleResume = async () => {
        setResuming(true);
        try {
            await resume();
            toast.success('Plan resumed');
        } catch {
            toast.error("We couldn't resume your plan. Please try again.");
        } finally {
            setResuming(false);
        }
    };

    const switchPlan = switchTarget ? findPlan(switchTarget.planId) : undefined;
    const switchPrice =
        switchPlan && switchTarget && billing
            ? getPlanPrice(switchPlan, switchTarget.interval, billing.currency)
            : undefined;

    let content: ReactNode;
    if (status === 'success') {
        content = <PaymentConfirmation />;
    } else if (isLoading || !billing || !view) {
        content = (
            <div aria-hidden="true" className="flex flex-col gap-6">
                <Skeleton className="h-8 w-56" />
                <div className="grid gap-4 min-[720px]:grid-cols-2">
                    <Skeleton className="h-[420px]" />
                    <Skeleton className="h-[420px]" />
                </div>
            </div>
        );
    } else if (view.mode === 'choose') {
        content = (
            <>
                {status === 'cancelled' && (
                    <Alert variant="warning" title="Checkout was cancelled">
                        You can choose a plan again whenever you&apos;re ready.
                    </Alert>
                )}
                {view.notice && (
                    <Alert variant={view.notice.tone} title={view.notice.title}>
                        {view.notice.body}
                    </Alert>
                )}
                <div className="flex flex-col gap-1.5">
                    <h2 className="text-2xl font-medium tracking-tight text-fg">Choose your plan</h2>
                    <p className="text-ui text-fg-3">
                        {billing.trialEligible
                            ? `Try any plan free for ${TRIAL_DAYS} days.`
                            : 'Pick the plan that fits how you use DocGPT.'}
                    </p>
                </div>
                <PricingSection
                    currency={billing.currency}
                    trialEligible={billing.trialEligible}
                    current={null}
                    busyPlanId={busyPlanId}
                    onSelect={handleSelect}
                />
            </>
        );
    } else {
        const sub = billing.subscription;
        content = (
            <>
                {view.notice && (
                    <Alert
                        variant={view.notice.tone}
                        title={view.notice.title}
                        action={
                            view.state === 'past_due' ? (
                                <Button variant="secondary" size="sm" onClick={openPaymentPortal}>
                                    Update payment method
                                </Button>
                            ) : undefined
                        }
                    >
                        {view.notice.body}
                    </Alert>
                )}
                <CurrentPlanCard
                    view={view}
                    currency={billing.currency}
                    resuming={resuming}
                    onCancel={() => setCancelOpen(true)}
                    onResume={handleResume}
                    onManagePayment={openPaymentPortal}
                />
                <Section title="Usage">
                    <UsageMeters usage={billing.usage} />
                </Section>
                <Section title="Change plan">
                    <PricingSection
                        currency={billing.currency}
                        trialEligible={false}
                        current={sub ? { planId: sub.planId, interval: sub.interval } : null}
                        busyPlanId={busyPlanId}
                        onSelect={handleSelect}
                    />
                </Section>
                <Section title="Invoices">
                    <InvoiceList invoices={billing.invoices} />
                </Section>
            </>
        );
    }

    return (
        <>
            <header className="flex h-12 shrink-0 items-center gap-2 border-b border-line-subtle px-3">
                <SidebarToggle />
                <h1 className="text-ui font-medium text-fg">Billing</h1>
            </header>
            <div className="min-h-0 flex-1 overflow-y-auto">
                <div className="mx-auto flex w-full max-w-[960px] flex-col gap-8 px-6 py-8">{content}</div>
            </div>

            <ConfirmDialog
                open={cancelOpen}
                onOpenChange={setCancelOpen}
                title="Cancel your plan?"
                description={
                    view?.periodEndText
                        ? `Your plan stays active until ${view.periodEndText}. After that you'll lose access. You can resume any time before then.`
                        : "Your plan stays active until the end of the current period. After that you'll lose access. You can resume any time before then."
                }
                confirmLabel="Cancel plan"
                cancelLabel="Keep plan"
                destructive
                onConfirm={async () => {
                    try {
                        await cancel();
                        toast.success('Cancellation scheduled');
                    } catch (error) {
                        toast.error("We couldn't cancel your plan. Please try again.");
                        throw error;
                    }
                }}
            />

            <ConfirmDialog
                open={switchOpen}
                onOpenChange={setSwitchOpen}
                title={`Switch to ${switchPlan?.name ?? 'this plan'}?`}
                // PLACEHOLDER wording: how a change is charged (e.g. proration) depends on your backend.
                description={
                    switchPlan && switchPrice && switchTarget
                        ? `Your plan will change to ${switchPlan.name}, billed ${formatMoney(
                            switchPrice.total,
                            switchPrice.currency,
                        )} per ${switchTarget.interval === 'year' ? 'year' : 'month'}.`
                        : ''
                }
                confirmLabel="Switch plan"
                onConfirm={async () => {
                    if (!switchTarget) return;
                    try {
                        await changePlan(switchTarget.planId, switchTarget.interval);
                        toast.success('Plan updated');
                    } catch (error) {
                        toast.error("We couldn't change your plan. Please try again.");
                        throw error;
                    }
                }}
            />
        </>
    );
}