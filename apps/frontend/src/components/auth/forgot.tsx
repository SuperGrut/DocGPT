'use client';

import { useForm, SubmitHandler, FormProvider } from 'react-hook-form';
import { useFetch } from '@docgpt/helpers/utils/custom.fetch';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { classValidatorResolver } from '@hookform/resolvers/class-validator';
import { ForgotPasswordDto } from '@docgpt/nestjs-libraries/dtos/auth/forgot.password.dto';
import { AuthField } from '@docgpt/frontend/components/auth/auth.field';
import { AuthAlert, AuthButton } from '@docgpt/frontend/components/auth/auth.parts';

type Inputs = {
    email: string;
};

export function Forgot() {
    const [loading, setLoading] = useState(false);
    const [state, setState] = useState(false);
    const resolver = useMemo(() => {
        return classValidatorResolver(ForgotPasswordDto);
    }, []);
    const form = useForm<Inputs>({
        resolver,
    });
    const fetchData = useFetch();
    const onSubmit: SubmitHandler<Inputs> = async (data) => {
        setLoading(true);
        await fetchData('/auth/forgot', {
            method: 'POST',
            body: JSON.stringify({
                ...data,
                provider: 'LOCAL',
            }),
        });
        setState(true);
        setLoading(false);
    };
    return (
        <div className="flex flex-col">
            <FormProvider {...form}>
                <form noValidate onSubmit={form.handleSubmit(onSubmit)}>
                    <div>
                        <h1 className="mb-6 text-2xl font-medium tracking-tight text-fg">
                            Forgot password
                        </h1>
                    </div>
                    {!state ? (
                        <>
                            <div className="flex flex-col gap-4">
                                <AuthField
                                    name="email"
                                    label="Email"
                                    type="email"
                                    autoComplete="email"
                                    placeholder="you@company.com"
                                />
                            </div>
                            <div className="mt-6">
                                <div className="flex w-full">
                                    <AuthButton type="submit" loading={loading}>
                                        Send password reset email
                                    </AuthButton>
                                </div>
                                <p className="mt-4 text-center text-ui text-fg-3">
                                    <Link href="/auth/login" className="text-fg underline underline-offset-4">
                                        Go back to login
                                    </Link>
                                </p>
                            </div>
                        </>
                    ) : (
                        <>
                            <AuthAlert variant="success">
                                We&apos;ve sent you an email with a link to reset your password.
                            </AuthAlert>
                            <p className="mt-4 text-ui text-fg-3">
                                <Link href="/auth/login" className="text-fg underline underline-offset-4">
                                    Go back to login
                                </Link>
                            </p>
                        </>
                    )}
                </form>
            </FormProvider>
        </div>
    );
}