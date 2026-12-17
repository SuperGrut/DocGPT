'use client';

import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from 'react';
import clsx from 'clsx';

export type InputSize = 'sm' | 'md' | 'lg';

const sizes: Record<InputSize, string> = {
    sm: 'h-7 text-small',
    md: 'h-8 text-ui',
    lg: 'h-9 text-ui',
};

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
    /** Visible label. If you omit it, pass aria-label so the field still has a name. */
    label?: string;
    /** Keeps the label for screen readers only. */
    hideLabel?: boolean;
    hint?: string;
    /** Error text shown under the field. Takes the place of the hint. */
    error?: string;
    iconLeft?: ReactNode;
    inputSize?: InputSize;
}

/** Works controlled, uncontrolled, and with react-hook-form's register (ref is forwarded). */
export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
    {
        label,
        hideLabel = false,
        hint,
        error,
        iconLeft,
        inputSize = 'md',
        className,
        id,
        disabled,
        ...rest
    },
    ref,
) {
    const autoId = useId();
    const inputId = id ?? autoId;
    const hintId = `${inputId}-hint`;
    const errorId = `${inputId}-error`;
    const describedBy = error ? errorId : hint ? hintId : undefined;

    return (
        <div className="flex flex-col gap-1.5">
            {label && (
                <label
                    htmlFor={inputId}
                    className={clsx('text-ui font-medium text-fg-2', hideLabel && 'sr-only')}
                >
                    {label}
                </label>
            )}
            <div className="relative">
                {iconLeft && (
                    <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-y-0 left-2.5 flex items-center text-fg-3"
                    >
                        {iconLeft}
                    </span>
                )}
                <input
                    ref={ref}
                    id={inputId}
                    disabled={disabled}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={describedBy}
                    className={clsx(
                        'w-full rounded-sm border bg-panel text-fg transition-colors',
                        'placeholder:text-fg-3 focus-visible:border-brand',
                        'disabled:cursor-not-allowed disabled:opacity-50',
                        sizes[inputSize],
                        iconLeft ? 'pl-8 pr-3' : 'px-3',
                        error ? 'border-danger' : 'border-line hover:border-line-strong',
                        className,
                    )}
                    {...rest}
                />
            </div>
            {error ? (
                <p id={errorId} role="alert" className="text-small text-danger">
                    {error}
                </p>
            ) : hint ? (
                <p id={hintId} className="text-small text-fg-3">
                    {hint}
                </p>
            ) : null}
        </div>
    );
});