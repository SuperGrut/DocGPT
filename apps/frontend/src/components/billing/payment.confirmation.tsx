'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button, LinkButton } from '@docgpt/react/form/button.1';
import { AlertIcon, CheckIcon } from '@docgpt/react/form/icons';
import { ProgressRing } from '@docgpt/react/form/progress';
import { useBilling } from '@docgpt/react/hooks/use.billing';
import { deriveBillingView } from '@docgpt/react/billing/billing';
import {
    CONFIRM_POLL_MS,
    CONFIRM_TIMEOUT_MS,
    SUPPORT_EMAIL,
} from '@docgpt/react/billing/billing.config';

/**
 * Shown after the provider sends the user back. Only the backend can say a payment worked
 * (it hears from the provider), so we ask it until it does, then continue to the app.
 */
export function PaymentConfirmation() {
    const router = useRouter();
    const { billing, refresh } = useBilling();
    const [timedOut, setTimedOut] = useState(false);
    const [attempt, setAttempt] = useState(0);

    const view = useMemo(() => (billing ? deriveBillingView(billing) : null), [billing]);
    const confirmed =
        view?.mode === 'manage' && (view.state === 'trialing' || view.state === 'active');

    // Ask the backend every couple of seconds, until it confirms or we give up.
    useEffect(() => {
        if (confirmed) return;
        const startedAt = Date.now();
        const timer = window.setInterval(async () => {
            if (Date.now() - startedAt > CONFIRM_TIMEOUT_MS) {
                window.clearInterval(timer);
                setTimedOut(true);
                return;
            }
            try {
                await refresh();
            } catch {
                // A failed check is retried on the next tick.
            }
        }, CONFIRM_POLL_MS);
        return () => window.clearInterval(timer);
    }, [confirmed, refresh, attempt]);

    // Once confirmed, show the success state for a moment, then enter the app.
    useEffect(() => {
        if (!confirmed) return;
        const timer = window.setTimeout(() => router.replace('/chat'), 1500);
        return () => window.clearTimeout(timer);
    }, [confirmed, router]);

    const checkAgain = () => {
        setTimedOut(false);
        setAttempt((n) => n + 1);
    };

    return (
        <div
            aria-live="polite"
            className="mx-auto flex max-w-[420px] flex-col items-center gap-4 py-16 text-center"
        >
            {confirmed ? (
                <>
                    <span className="grid size-10 place-items-center rounded-full bg-success/15 text-success">
                        <CheckIcon size={20} />
                    </span>
                    <h2 className="text-xl font-medium tracking-tight text-fg">You&apos;re all set</h2>
                    <p className="text-ui text-fg-3">Taking you to DocGPT…</p>
                    <LinkButton href="/chat">Go to chat</LinkButton>
                </>
            ) : timedOut ? (
                <>
                    <span className="grid size-10 place-items-center rounded-full bg-warning/15 text-warning">
                        <AlertIcon size={20} />
                    </span>
                    <h2 className="text-xl font-medium tracking-tight text-fg">
                        This is taking longer than expected
                    </h2>
                    <p className="text-ui text-fg-3">
                        Your payment may still be processing. Check again in a moment. If you were charged and
                        nothing changes, contact{' '}
                        <a
                            href={`mailto:${SUPPORT_EMAIL}`}
                            className="text-fg-2 underline underline-offset-2 hover:text-fg"
                        >
                            {SUPPORT_EMAIL}
                        </a>
                        .
                    </p>
                    <div className="flex gap-2">
                        <Button onClick={checkAgain}>Check again</Button>
                        <LinkButton href="/billing" variant="secondary">
                            Back to plans
                        </LinkButton>
                    </div>
                </>
            ) : (
                <>
                    <ProgressRing label="Confirming your payment" size={28} />
                    <h2 className="text-xl font-medium tracking-tight text-fg">Confirming your payment…</h2>
                    <p className="text-ui text-fg-3">This usually takes a few seconds. Keep this page open.</p>
                </>
            )}
        </div>
    );
}