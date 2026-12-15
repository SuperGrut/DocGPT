import type { ReactNode } from 'react';
import clsx from 'clsx';

/** Primary button look. Also used for <Link> styled as a button. */
export const authButtonClass =
    'inline-flex h-9 w-full items-center justify-center gap-2 rounded-sm bg-brand px-4 text-ui font-medium text-brand-fg transition-colors hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-60';

/** Button with spinner. Disabled and aria-busy while loading. Submits by default. */
export function AuthButton({
    type = 'submit',
    loading = false,
    loadingLabel,
    disabled = false,
    onClick,
    children,
}: {
    type?: 'submit' | 'button';
    loading?: boolean;
    loadingLabel?: string;
    disabled?: boolean;
    onClick?: () => void;
    children: ReactNode;
}) {
    return (
        <button
            type={type}
            disabled={loading || disabled}
            aria-busy={loading}
            onClick={onClick}
            className={authButtonClass}
        >
            {loading && (
                <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    className="size-4 animate-spin motion-reduce:animate-none"
                >
                    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="3" opacity="0.25" />
                    <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                </svg>
            )}
            {loading ? (loadingLabel ?? children) : children}
        </button>
    );
}

/** Same component, original name, so login.tsx and register.tsx keep working. */
export const AuthSubmitButton = AuthButton;

/** Form-level message. Text stays high-contrast; the color lives in the border, tint and icon. */
export function AuthAlert({
    variant = 'error',
    children,
}: {
    variant?: 'error' | 'warning' | 'success';
    children: ReactNode;
}) {
    const styles = {
        error: { box: 'border-danger/40 bg-danger/10', icon: 'text-danger' },
        warning: { box: 'border-warning/40 bg-warning/10', icon: 'text-warning' },
        success: { box: 'border-success/40 bg-success/10', icon: 'text-success' },
    }[variant];
    return (
        <div
            role={variant === 'error' ? 'alert' : 'status'}
            className={clsx('flex gap-2.5 rounded-sm border px-3 py-2.5 text-ui text-fg', styles.box)}
        >
            <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className={clsx('mt-0.5 size-4 shrink-0', styles.icon)}
            >
                <circle cx="12" cy="12" r="9" />
                {variant === 'success' ? <path d="M8.5 12.5l2.5 2.5 4.5-5" /> : <path d="M12 8v5M12 16h.01" />}
            </svg>
            <div>{children}</div>
        </div>
    );
}

export function AuthDivider({ label = 'or' }: { label?: string }) {
    return (
        <div className="flex items-center gap-3 text-small text-fg-3">
            <span aria-hidden="true" className="h-px flex-1 bg-line" />
            {label}
            <span aria-hidden="true" className="h-px flex-1 bg-line" />
        </div>
    );
}