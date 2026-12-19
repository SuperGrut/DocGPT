'use client';

import { useEffect, useRef, useState } from 'react';
import { Button, IconButton } from '@docgpt/react/form/button.1';
import { AlertIcon, CheckIcon, CloseIcon } from '@docgpt/react/form/icons';
import { useToastStore, type Toast } from '@docgpt/react/store/toast.store';

function ToastItem({ toast }: { toast: Toast }) {
    const dismiss = useToastStore((state) => state.dismiss);
    const [paused, setPaused] = useState(false);

    // The timer restarts after a hover or focus, so it never vanishes while being read.
    useEffect(() => {
        if (toast.duration <= 0 || paused) return;
        const timer = window.setTimeout(() => dismiss(toast.id), toast.duration);
        return () => window.clearTimeout(timer);
    }, [toast.id, toast.duration, paused, dismiss]);

    return (
        <li
            role={toast.tone === 'error' ? 'alert' : 'status'}
            onPointerEnter={() => setPaused(true)}
            onPointerLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)}
            onBlur={() => setPaused(false)}
            className="pointer-events-auto flex w-[360px] max-w-[calc(100vw-32px)] items-center gap-3 rounded-md border border-line bg-elevated py-2.5 pl-3 pr-2 text-ui text-fg shadow-lg"
        >
            {toast.tone === 'success' && <CheckIcon className="shrink-0 text-success" />}
            {toast.tone === 'error' && <AlertIcon className="shrink-0 text-danger" />}
            <span className="min-w-0 flex-1">{toast.message}</span>
            {toast.action && (
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                        toast.action?.onClick();
                        dismiss(toast.id);
                    }}
                >
                    {toast.action.label}
                </Button>
            )}
            <IconButton
                label="Dismiss notification"
                icon={<CloseIcon />}
                size="sm"
                onClick={() => dismiss(toast.id)}
            />
        </li>
    );
}

/** Mount once, in the (site) layout. Renders in the browser's top layer, so nothing can cover it. */
export function Toaster() {
    const toasts = useToastStore((state) => state.toasts);
    const ref = useRef<HTMLOListElement>(null);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const isOpen = el.matches(':popover-open');
        if (toasts.length === 0) {
            if (isOpen) el.hidePopover();
            return;
        }
        // Re-show so the stack always sits above anything opened in the meantime.
        if (isOpen) el.hidePopover();
        el.showPopover();
    }, [toasts.length]);

    return (
        <ol
            ref={ref}
            popover="manual"
            aria-label="Notifications"
            className="pointer-events-none fixed bottom-4 left-auto right-4 top-auto m-0 flex flex-col items-end gap-2 overflow-visible border-0 bg-transparent p-0"
        >
            {toasts.map((t) => (
                <ToastItem key={t.id} toast={t} />
            ))}
        </ol>
    );
}