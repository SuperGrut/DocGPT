'use client';

import { useEffect, useId, useRef, type ReactNode } from 'react';
import clsx from 'clsx';
import { IconButton } from '@docgpt/react/form/button.1';
import { CloseIcon } from '@docgpt/react/form/icons';

export type DialogSize = 'sm' | 'md' | 'lg';

const widths: Record<DialogSize, string> = {
    sm: 'max-w-[380px]',
    md: 'max-w-[460px]',
    lg: 'max-w-[580px]',
};

export interface DialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    title: string;
    description?: ReactNode;
    children?: ReactNode;
    /** Usually the action buttons. Right-aligned. */
    footer?: ReactNode;
    size?: DialogSize;
    showClose?: boolean;
}

/**
 * Built on the native <dialog> element: the browser handles focus trapping, Escape,
 * making the page behind inert, and returning focus to what opened it.
 * Put `data-autofocus` on the element that should get focus first (e.g. Cancel in a
 * destructive confirm). Without it, the first focusable element gets it.
 */
export function Dialog({
    open,
    onOpenChange,
    title,
    description,
    children,
    footer,
    size = 'md',
    showClose = true,
}: DialogProps) {
    const ref = useRef<HTMLDialogElement>(null);
    const pressedOnBackdrop = useRef(false);
    const titleId = useId();
    const descriptionId = useId();

    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        if (open && !el.open) {
            el.showModal();
            el.querySelector<HTMLElement>('[data-autofocus]')?.focus();
        } else if (!open && el.open) {
            el.close();
        }
    }, [open]);

    // A native modal dialog does not stop the page behind it from scrolling.
    useEffect(() => {
        if (!open) return;
        const root = document.documentElement;
        const previous = root.style.overflow;
        root.style.overflow = 'hidden';
        return () => {
            root.style.overflow = previous;
        };
    }, [open]);

    return (
        <dialog
            ref={ref}
            aria-labelledby={titleId}
            aria-describedby={description ? descriptionId : undefined}
            // Fires for Escape and for close(). Keeps the parent's state in sync.
            onClose={() => onOpenChange(false)}
            // A click on the backdrop lands on the <dialog> itself. Require the press to start
            // there too, so dragging a text selection out of the dialog doesn't close it.
            onPointerDown={(e) => {
                pressedOnBackdrop.current = e.target === e.currentTarget;
            }}
            onClick={(e) => {
                if (pressedOnBackdrop.current && e.target === e.currentTarget) onOpenChange(false);
                pressedOnBackdrop.current = false;
            }}
            className={clsx(
                'm-auto w-[calc(100%-32px)] rounded-lg border border-line bg-elevated p-0 text-fg shadow-lg backdrop:bg-black/50',
                widths[size],
            )}
        >
            {open && (
                <div className="flex flex-col gap-4 p-5">
                    <div className="flex items-start gap-3">
                        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                            <h2 id={titleId} className="text-chat font-medium text-fg">
                                {title}
                            </h2>
                            {description && (
                                <div id={descriptionId} className="text-ui text-fg-3">
                                    {description}
                                </div>
                            )}
                        </div>
                        {showClose && (
                            <IconButton
                                label="Close"
                                icon={<CloseIcon />}
                                size="sm"
                                onClick={() => onOpenChange(false)}
                            />
                        )}
                    </div>
                    {children}
                    {footer && <div className="flex justify-end gap-2">{footer}</div>}
                </div>
            )}
        </dialog>
    );
}