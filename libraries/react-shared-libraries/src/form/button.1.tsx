import {
    forwardRef,
    type AnchorHTMLAttributes,
    type ButtonHTMLAttributes,
    type ReactNode,
} from 'react';
import Link, { type LinkProps } from 'next/link';
import clsx from 'clsx';
import { Spinner } from '@docgpt/react/form/spinner';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

const base =
    'inline-flex shrink-0 select-none items-center justify-center gap-2 whitespace-nowrap rounded-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50';

const variants: Record<ButtonVariant, string> = {
    primary: 'bg-brand text-brand-fg hover:bg-brand-hover',
    secondary: 'border border-line bg-surface text-fg hover:bg-hover',
    ghost: 'text-fg-2 hover:bg-hover hover:text-fg',
    // Red text instead of a red fill: white on the danger color fails AA contrast.
    danger: 'border border-line bg-surface text-danger hover:bg-danger/10',
};

const sizes: Record<ButtonSize, string> = {
    sm: 'h-7 px-2.5 text-small',
    md: 'h-8 px-3 text-ui',
    lg: 'h-9 px-4 text-ui',
};

const squareSizes: Record<ButtonSize, string> = {
    sm: 'size-7 text-small',
    md: 'size-8 text-ui',
    lg: 'size-9 text-ui',
};

/** The button look as a class string, for things that must render as another element (e.g. a link). */
export function buttonStyles({
    variant = 'primary',
    size = 'md',
    fullWidth = false,
}: { variant?: ButtonVariant; size?: ButtonSize; fullWidth?: boolean } = {}) {
    return clsx(base, variants[variant], sizes[size], fullWidth && 'w-full');
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: ButtonVariant;
    size?: ButtonSize;
    /** Shows a spinner and disables the button. The label stays visible. */
    loading?: boolean;
    /** Optional icon before the label. Replaced by the spinner while loading. */
    iconLeft?: ReactNode;
    fullWidth?: boolean;
}

/**
 * Note: `type` defaults to "button", not "submit". Pass type="submit" in forms.
 * `className` is appended without merging, so use `variant` and `size` for
 * anything those cover instead of overriding with utilities.
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
    {
        variant = 'primary',
        size = 'md',
        loading = false,
        iconLeft,
        fullWidth = false,
        disabled,
        type = 'button',
        className,
        children,
        ...rest
    },
    ref,
) {
    return (
        <button
            ref={ref}
            type={type}
            disabled={disabled || loading}
            aria-busy={loading || undefined}
            className={clsx(buttonStyles({ variant, size, fullWidth }), className)}
            {...rest}
        >
            {loading ? <Spinner /> : iconLeft}
            {children}
        </button>
    );
});

export interface IconButtonProps
    extends Omit<ButtonProps, 'children' | 'iconLeft' | 'fullWidth'> {
    /** Required. Becomes the accessible name, since there is no visible text. */
    label: string;
    icon: ReactNode;
}

/** Square, icon-only button. Defaults to the ghost variant. */
export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
    {
        label,
        icon,
        variant = 'ghost',
        size = 'md',
        loading = false,
        disabled,
        type = 'button',
        className,
        ...rest
    },
    ref,
) {
    return (
        <button
            ref={ref}
            type={type}
            aria-label={label}
            disabled={disabled || loading}
            aria-busy={loading || undefined}
            className={clsx(base, variants[variant], squareSizes[size], className)}
            {...rest}
        >
            {loading ? <Spinner /> : icon}
        </button>
    );
});

export interface LinkButtonProps
    extends LinkProps,
    Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof LinkProps> {
    variant?: ButtonVariant;
    size?: ButtonSize;
    iconLeft?: ReactNode;
    fullWidth?: boolean;
    children: ReactNode;
}

/** A Next.js link that looks like a Button. Use it for navigation, so it keeps link behavior. */
export const LinkButton = forwardRef<HTMLAnchorElement, LinkButtonProps>(function LinkButton(
    { variant, size, iconLeft, fullWidth, className, children, ...rest },
    ref,
) {
    return (
        <Link
            ref={ref}
            className={clsx(buttonStyles({ variant, size, fullWidth }), className)}
            {...rest}
        >
            {iconLeft}
            {children}
        </Link>
    );
});