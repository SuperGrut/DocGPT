'use client';
import { useForm, SubmitHandler, FormProvider } from 'react-hook-form';
import { useFetch } from '@docgpt/helpers/utils/custom.fetch';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { classValidatorResolver } from '@hookform/resolvers/class-validator';
import { ForgotReturnPasswordDto } from '@docgpt/nestjs-libraries/dtos/auth/forgot.return.password.dto';
import { AuthField } from '@docgpt/frontend/components/auth/auth.field';
import { AuthAlert, AuthButton } from '@docgpt/frontend/components/auth/auth.parts';

type Inputs = {
    password: string;
    repeatPassword: string;
    token: string;
};

export function ForgotReturn({ token }: { token: string }) {
    const [loading, setLoading] = useState(false);
    const [state, setState] = useState(false);
    const resolver = useMemo(() => {
        return classValidatorResolver(ForgotReturnPasswordDto);
    }, []);
    const form = useForm<Inputs>({
        resolver,
        mode: 'onChange',
        defaultValues: {
            token,
        },
    });
    const fetchData = useFetch();
    const onSubmit: SubmitHandler<Inputs> = async (data) => {
        setLoading(true);
        const { reset } = await (
            await fetchData('/auth/forgot-return', {
                method: 'POST',
                body: JSON.stringify({
                    ...data,
                }),
            })
        ).json();
        setState(true);
        if (!reset) {
            form.setError('password', {
                type: 'manual',
                message: 'Your password reset link has expired. Please try again.',
            });
            return false;
        }
        setLoading(false);
    };
    return (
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
                                name="password"
                                label="New password"
                                type="password"
                                autoComplete="new-password"
                            />
                            <AuthField
                                name="repeatPassword"
                                label="Repeat password"
                                type="password"
                                autoComplete="new-password"
                            />
                        </div>
                        <div className="mt-6">
                            <div className="flex w-full">
                                <AuthButton type="submit" loading={loading}>
                                    Change password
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
                            We successfully reset your password. You can now sign in with your new password.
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
    );
}