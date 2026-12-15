'use client';

import { FormProvider, SubmitHandler, useForm } from 'react-hook-form';
import { useFetch } from '@docgpt/helpers/utils/custom.fetch';
import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { AuthField } from '@docgpt/frontend/components/auth/auth.field';
import {
    AuthAlert,
    AuthButton,
    authButtonClass,
} from '@docgpt/frontend/components/auth/auth.parts';

type ResendInputs = {
    email: string;
};

type ResendStatus = 'idle' | 'sent' | 'already_activated';

const COOLDOWN_SECONDS = 60;

export function Activate() {
    const fetch = useFetch();
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState<ResendStatus>('idle');
    const [cooldown, setCooldown] = useState(0);
    const form = useForm<ResendInputs>();

    useEffect(() => {
        if (cooldown <= 0) return;

        const timer = setInterval(() => {
            setCooldown((prev) => prev - 1);
        }, 1000);

        return () => clearInterval(timer);
    }, [cooldown]);

    const resetToForm = useCallback(() => {
        setStatus('idle');
        setCooldown(COOLDOWN_SECONDS);
    }, []);

    const onSubmit: SubmitHandler<ResendInputs> = async (data) => {
        setLoading(true);
        try {
            const response = await fetch('/auth/resend-activation', {
                method: 'POST',
                body: JSON.stringify(data),
            });
            const result = await response.json();
            if (result.success) {
                setStatus('sent');
                setCooldown(COOLDOWN_SECONDS);
            } else if (result.message === 'Account is already activated') {
                setStatus('already_activated');
            } else {
                form.setError('email', {
                    message: result.message || 'Failed to resend activation email',
                });
            }
        } catch (e) {
            form.setError('email', {
                message: 'An error occurred. Please try again.',
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col">
            <div>
                <h1 className="mb-2 text-2xl font-medium tracking-tight text-fg">
                    Activate your account
                </h1>
            </div>
            <div className="text-ui text-fg-3">
                Thank you for registering!
                <br />
                Please check your email to activate your account.
            </div>

            <div className="mt-8 border-t border-line pt-6">
                <h2 className="mb-4 text-chat font-medium text-fg">
                    Didn&apos;t receive the email?
                </h2>
                {status === 'sent' ? (
                    <div className="flex flex-col gap-4">
                        <AuthAlert variant="success">
                            Activation email has been sent! Please check your inbox.
                        </AuthAlert>
                        {cooldown > 0 ? (
                            <p className="text-ui text-fg-3">You can resend in {cooldown}s</p>
                        ) : (
                            <AuthButton type="button" onClick={resetToForm}>
                                Send again
                            </AuthButton>
                        )}
                    </div>
                ) : status === 'already_activated' ? (
                    <div className="flex flex-col gap-4">
                        <AuthAlert variant="success">
                            Great news! Your account is already activated.
                        </AuthAlert>
                        <Link href="/auth/login" className={authButtonClass}>
                            Go to login
                        </Link>
                    </div>
                ) : (
                    <FormProvider {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
                            <AuthField
                                name="email"
                                label="Email"
                                type="email"
                                autoComplete="email"
                                placeholder="you@company.com"
                                rules={{ required: 'Enter the email you registered with' }}
                            />
                            <AuthButton type="submit" loading={loading} disabled={cooldown > 0}>
                                {cooldown > 0 ? `You can resend in ${cooldown}s` : 'Resend activation email'}
                            </AuthButton>
                        </form>
                    </FormProvider>
                )}
                {status !== 'already_activated' && (
                    <p className="mt-4 text-ui text-fg-3">
                        Already activated?&nbsp;
                        <Link href="/auth/login" className="text-fg underline underline-offset-4">
                            Sign in
                        </Link>
                    </p>
                )}
            </div>
        </div>
    );
}