'use client';

import { useForm, SubmitHandler, FormProvider } from 'react-hook-form';
import { classValidatorResolver } from '@hookform/resolvers/class-validator';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useFetch } from '@docgpt/helpers/utils/custom.fetch';
import { LoginUserDto } from '@docgpt/nestjs-libraries/dtos/auth/login.user.dto';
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
    providerToken: '';
    provider: 'LOCAL';
};

export function Login() {
    const [loading, setLoading] = useState(false);
    const [notActivated, setNotActivated] = useState(false);
    const resolver = useMemo(() => classValidatorResolver(LoginUserDto), []);
    const form = useForm<Inputs>({
        resolver,
        defaultValues: {
            providerToken: '',
            provider: 'LOCAL',
        },
    });
    const fetchData = useFetch();
    const serverError = form.formState.errors.root?.server?.message;

    const onSubmit: SubmitHandler<Inputs> = async (data) => {
        setLoading(true);
        setNotActivated(false);
        try {
            const login = await fetchData('/auth/login', {
                method: 'POST',
                body: JSON.stringify({
                    ...data,
                    provider: 'LOCAL',
                }),
            });
            if (login.status === 400) {
                const errorMessage = await login.text();
                if (errorMessage === 'User is not activated') {
                    setNotActivated(true);
                } else {
                    form.setError('email', {
                        message: errorMessage,
                    });
                }
                setLoading(false);
            } else if (!login.ok) {
                form.setError('root.server', {
                    message: `Something went wrong (error ${login.status}). Try again in a moment.`,
                });
                setLoading(false);
            }
            // On success nothing happens here, same as before: the spinner stays on
            // until your fetch wrapper redirects or reloads the page.
        } catch {
            form.setError('root.server', {
                message: "We couldn't reach the server. Check your connection and try again.",
            });
            setLoading(false);
        }
    };

    return (
        <FormProvider {...form}>
            <form
                noValidate
                aria-labelledby="login-title"
                onSubmit={form.handleSubmit(onSubmit)}
                className="flex flex-col gap-6"
            >
                <header className="flex flex-col gap-1.5">
                    <h1 id="login-title" className="text-2xl font-medium tracking-tight text-fg">
                        Sign in
                    </h1>
                    <p className="text-ui text-fg-3">Open your documents and pick up your chats.</p>
                </header>

                {serverError && <AuthAlert>{serverError}</AuthAlert>}

                {notActivated && (
                    <AuthAlert variant="warning">
                        <p>Your account isn&apos;t activated yet. Check your email for the activation link.</p>
                        <Link
                            href="/auth/activate"
                            className="mt-1 inline-block underline underline-offset-2"
                        >
                            Resend activation email
                        </Link>
                    </AuthAlert>
                )}

                <div className="flex flex-col gap-3">
                    {genericOauth ? <OauthProvider /> : <GoogleProvider />}
                </div>

                <AuthDivider />

                <fieldset disabled={loading} className="m-0 flex min-w-0 flex-col gap-4 border-0 p-0">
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
                        autoComplete="current-password"
                        labelAction={
                            <Link
                                href="/auth/forgot"
                                className="text-small text-fg-3 underline underline-offset-2 hover:text-fg"
                            >
                                Forgot password?
                            </Link>
                        }
                    />
                    <AuthSubmitButton loading={loading} loadingLabel="Signing in…">
                        Sign in
                    </AuthSubmitButton>
                </fieldset>

                <p className="text-center text-ui text-fg-3">
                    Don&apos;t have an account?{' '}
                    <Link href="/auth" className="text-fg underline underline-offset-4">
                        Sign up
                    </Link>
                </p>
            </form>
        </FormProvider>
    );
}