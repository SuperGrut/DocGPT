'use client';

import { useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { useFormContext, type RegisterOptions } from 'react-hook-form';
import clsx from 'clsx';

type AuthFieldProps = {
    name: string;
    label: string;
    labelAction?: ReactNode;
    rules?: RegisterOptions;
} & Omit<
    InputHTMLAttributes<HTMLInputElement>,
    'name' | 'id'
>;

/** Label + input + inline error, wired to the surrounding react-hook-form context. */
export function AuthField({ name, label, labelAction, rules, className, ...rest }: AuthFieldProps) {
    const id = useId();
    const {
        register,
        formState: { errors },
    } = useFormContext();
    const error = errors[name]?.message as string | undefined;
    const errorId = `${id}-error`;

    return (
        <div className="flex flex-col gap-1.5">
            <div className="flex items-baseline justify-between gap-3">
                <label htmlFor={id} className="text-ui font-medium text-fg-2">
                    {label}
                </label>
                {labelAction}
            </div>
            <input
                {...rest}
                {...register(name, rules)}
                id={id}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? errorId : undefined}
                className={clsx(
                    'h-9 rounded-sm border bg-panel px-3 text-ui text-fg transition-colors',
                    'placeholder:text-fg-3 focus-visible:border-brand',
                    'disabled:cursor-not-allowed disabled:opacity-50',
                    error ? 'border-danger' : 'border-line hover:border-line-strong',
                    className,
                )}
            />
            {error && (
                <p id={errorId} role="alert" className="text-small text-danger">
                    {error}
                </p>
            )}
        </div>
    );
}