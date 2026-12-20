import type { ReactNode } from 'react';
import clsx from 'clsx';

export type BadgeTone = 'neutral' | 'brand' | 'success' | 'warning' | 'danger' | 'highlight';

// The tone lives in the dot. Text always stays in a high-contrast color, so every tone passes AA in both themes.
const dots: Record<BadgeTone, string> = {
    neutral: 'bg-fg-4',
    brand: 'bg-brand',
    success: 'bg-success',
    warning: 'bg-warning',
    danger: 'bg-danger',
    highlight: 'bg-highlight',
};

export interface BadgeProps {
    tone?: BadgeTone;
    /** Show the colored dot. Defaults to true for every tone except neutral. */
    dot?: boolean;
    children: ReactNode;
    className?: string;
}

export function Badge({ tone = 'neutral', dot, children, className }: BadgeProps) {
    const showDot = dot ?? tone !== 'neutral';
    return (
        <span
            className={clsx(
                'inline-flex h-5 items-center gap-1.5 rounded-full bg-hover px-2 text-small font-medium text-fg-2',
                className,
            )}
        >
            {showDot && <span aria-hidden="true" className={clsx('size-1.5 rounded-full', dots[tone])} />}
            {children}
        </span>
    );
}