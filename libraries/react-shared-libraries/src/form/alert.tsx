import type { ReactNode } from 'react';
import clsx from 'clsx';
import { AlertIcon, CheckIcon } from '@docgpt/react/form/icons';

export type AlertVariant = 'info' | 'success' | 'warning' | 'error';

const styles: Record<AlertVariant, { box: string; icon: string }> = {
    info: { box: 'border-brand/40 bg-brand/10', icon: 'text-brand' },
    success: { box: 'border-success/40 bg-success/10', icon: 'text-success' },
    warning: { box: 'border-warning/40 bg-warning/10', icon: 'text-warning' },
    error: { box: 'border-danger/40 bg-danger/10', icon: 'text-danger' },
};

export interface AlertProps {
    variant?: AlertVariant;
    title?: string;
    children?: ReactNode;
    /** Optional button on the right. */
    action?: ReactNode;
}

/** Message block. Text stays high-contrast; the color lives in the border, tint and icon. */
export function Alert({ variant = 'info', title, children, action }: AlertProps) {
    const s = styles[variant];
    return (
        <div
            role={variant === 'error' ? 'alert' : 'status'}
            className={clsx('flex items-start gap-3 rounded-md border px-3.5 py-3 text-ui text-fg', s.box)}
        >
            <span className={clsx('mt-0.5 shrink-0', s.icon)}>
                {variant === 'success' ? <CheckIcon /> : <AlertIcon />}
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                {title && <p className="font-medium">{title}</p>}
                {children && <div className="text-fg-2">{children}</div>}
            </div>
            {action && <div className="shrink-0">{action}</div>}
        </div>
    );
}