'use client';

import { FormProvider, SubmitHandler, useForm } from 'react-hook-form';
import { classValidatorResolver } from '@hookform/resolvers/class-validator';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useFetch } from '@docgpt/helpers/utils/custom.fetch';
import { CreateOrgUserDto } from '@docgpt/nestjs-libraries/dtos/auth/create.org.user.dtos';
import { LoadingComponent } from '@docgpt/frontend/components/layout/loading';
import { GoogleProvider } from '@docgpt/frontend/components/auth/provider/google.provider';
import { OauthProvider } from '@docgpt/frontend/components/auth/provider/oauth.provider';
import { AuthField } from '@docgpt/frontend/components/auth/auth.field';
import {
    AuthAlert,
    AuthDivider,
    AuthSubmitButton,
} from '@docgpt/frontend/components/auth/auth.parts';

// TODO: replace with useVariables()
const genericOauth: boolean = false;

type Inputs = {
    email: string;
    password: string;
    company: string;
    providerToken: string;
    provider: string;
};

/** Handles the OAuth redirect (?provider=...&code=...) before showing the form. */
export function Register() {
    const getQuery = useSearchParams();
    const fetch = useFetch();
    const [provider] = useState(getQuery?.get('provider')?.toUpperCase());
    const [code, setCode] = useState(getQuery?.get('code') || '');
    const [state] = useState(getQuery?.get('state') || '');
    const [show, setShow] = useState(false);

    useEffect(() => {
        if (provider && code) {
            load();
        }
    }, []);

    const load = useCallback(async () => {
        const { token } = await (
            await fetch(`/auth/oauth/${provider?.toUpperCase() || 'LOCAL'}/exists`, {
                method: 'POST',
                body: JSON.stringify({ code, state }),
            })
        ).json();

        if (token) {
            setCode(token);
            setShow(true);
        }
    }, [provider, code]);

    if (!code && !provider) {
        return <RegisterAfter token="" provider="LOCAL" />;
    }

    if (!show) {
        return <LoadingComponent />;
    }

    return <RegisterAfter token={code} provider={provider?.toUpperCase() || 'LOCAL'} />;
}

function getHelpfulReasonForRegistrationFailure(httpCode: number) {
    switch (httpCode) {
        case 400:
            return 'An account with this email already exists. Sign in instead.';
        case 404:
            return "We couldn't reach the server. If you host this yourself, check that NEXT_PUBLIC_BACKEND_URL is correct and the backend is running.";
    }
    return `Something went wrong (error ${httpCode}). Try again in a moment.`;
}

export function RegisterAfter({ token, provider }: { token: string; provider: string }) {
    const [loading, setLoading] = useState(false);
    const router = useRouter();
    const fetchData = useFetch();
    const isAfterProvider = !!token && !!provider;
    const resolver = useMemo(() => classValidatorResolver(CreateOrgUserDto), []);
    const form = useForm<Inputs>({
        resolver,
        defaultValues: { providerToken: token, provider },
    });
    const serverError = form.formState.errors.root?.server?.message;

    const onSubmit: SubmitHandler<Inputs> = async (data) => {
        setLoading(true);
        try {
            const response = await fetchData('/auth/register', {
                method: 'POST',
                body: JSON.stringify(data),
            });

            if (response.status === 200) {
                // TODO: fire the Plausible 'register' event here
                // Keep the spinner on while the next page loads, so nobody submits twice.
                router.push(response.headers.get('activate') === 'true' ? '/auth/activate' : '/auth/login');
                return;
            }

            if (response.status === 400) {
                const text = (await response.text()).trim();
                const readable = text && !text.startsWith('{') && !text.startsWith('[');
                form.setError('email', {
                    message: readable ? text : getHelpfulReasonForRegistrationFailure(400),
                });
            } else {
                form.setError('root.server', {
                    message: getHelpfulReasonForRegistrationFailure(response.status),
                });
            }
        } catch (e) {
            form.setError('root.server', {
                message: `We couldn't reach the server (${String(e)}). Check your connection and try again.`,
            });
        }
        setLoading(false);
    };

    return (
        <FormProvider {...form}>
            <form
                noValidate
                aria-labelledby="register-title"
                onSubmit={form.handleSubmit(onSubmit)}
                className="flex flex-col gap-6"
            >
                <header className="flex flex-col gap-1.5">
                    <h1 id="register-title" className="text-2xl font-medium tracking-tight text-fg">
                        Create your account
                    </h1>
                    <p className="text-ui text-fg-3">Upload a document and start asking it questions.</p>
                </header>

                {serverError && <AuthAlert>{serverError}</AuthAlert>}

                {!isAfterProvider && (
                    <>
                        <div className="flex flex-col gap-3">
                            {genericOauth ? <OauthProvider /> : <GoogleProvider />}
                        </div>
                        <AuthDivider />
                    </>
                )}

                <fieldset disabled={loading} className="m-0 flex min-w-0 flex-col gap-4 border-0 p-0">
                    {!isAfterProvider && (
                        <>
                            <AuthField
                                name="email"
                                label="Email"
                                type="email"
                                autoComplete="email"
                                placeholder="you@company.com"
                            />
                            <AuthField
                                name="password"
                                label="Password"
                                type="password"
                                autoComplete="new-password"
                            />
                        </>
                    )}
                    <AuthField name="company" label="Company" type="text" autoComplete="organization" />

                    <p className="text-small text-fg-3">
                        By creating an account you agree to our{' '}
                        <Link href="/terms" rel="nofollow" className="text-fg-2 underline underline-offset-2 hover:text-fg">
                            Terms of Service
                        </Link>{' '}
                        and{' '}
                        <Link href="/privacy" rel="nofollow" className="text-fg-2 underline underline-offset-2 hover:text-fg">
                            Privacy Policy
                        </Link>
                        .
                    </p>

                    <AuthSubmitButton loading={loading} loadingLabel="Creating account…">
                        Create account
                    </AuthSubmitButton>
                </fieldset>

                <p className="text-center text-ui text-fg-3">
                    Already have an account?{' '}
                    <Link href="/auth/login" className="text-fg underline underline-offset-4">
                        Sign in
                    </Link>
                </p>
            </form>
        </FormProvider>
    );
}