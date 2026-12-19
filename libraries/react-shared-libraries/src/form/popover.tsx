'use client';

import {
    useCallback,
    useEffect,
    useId,
    useLayoutEffect,
    useRef,
    useState,
    type KeyboardEventHandler,
    type ReactNode,
} from 'react';
import clsx from 'clsx';
import { computePosition, type Align, type Side } from '@docgpt/react/helpers/position';

export interface PopoverTriggerProps {
    /** Attach to the element the popover should anchor to. */
    ref: (el: HTMLElement | null) => void;
    popoverTarget: string;
    popoverTargetAction: 'toggle';
    'aria-haspopup': 'menu' | 'dialog';
    'aria-expanded': boolean;
    'aria-controls': string;
}

export interface PopoverApi {
    close: () => void;
}

export interface PopoverProps {
    /** Render the element that opens the popover and spread the given props onto it. */
    trigger: (props: PopoverTriggerProps) => ReactNode;
    /** Content is only mounted while the popover is open. */
    children: ReactNode | ((api: PopoverApi) => ReactNode);
    role?: 'menu' | 'dialog';
    /** Accessible name of the popover surface. */
    label?: string;
    side?: Side;
    align?: Align;
    offset?: number;
    onOpenChange?: (open: boolean) => void;
    onKeyDown?: KeyboardEventHandler<HTMLDivElement>;
    className?: string;
}

/**
 * Built on the browser's native Popover API: it renders in the top layer (no clipping by
 * overflow), closes on outside click and Escape, and the trigger toggles it without help.
 * We only add positioning and keep the open state in sync for aria-expanded.
 */
export function Popover({
    trigger,
    children,
    role = 'dialog',
    label,
    side = 'bottom',
    align = 'start',
    offset = 6,
    onOpenChange,
    onKeyDown,
    className,
}: PopoverProps) {
    const id = useId();
    const popoverRef = useRef<HTMLDivElement>(null);
    const anchorRef = useRef<HTMLElement | null>(null);
    const onOpenChangeRef = useRef(onOpenChange);
    const [open, setOpen] = useState(false);

    useEffect(() => {
        onOpenChangeRef.current = onOpenChange;
    });

    const setAnchor = useCallback((el: HTMLElement | null) => {
        anchorRef.current = el;
    }, []);

    const close = useCallback(() => {
        const el = popoverRef.current;
        if (el?.matches(':popover-open')) el.hidePopover();
    }, []);

    // Keep React state in sync with the native open/closed state.
    useEffect(() => {
        const el = popoverRef.current;
        if (!el) return;
        const onToggle = (event: Event) => {
            const isOpen = (event as Event & { newState?: string }).newState === 'open';
            setOpen(isOpen);
            onOpenChangeRef.current?.(isOpen);
            if (!isOpen) {
                // Escape or an outside click can leave focus on <body>. Return it to the trigger.
                const active = document.activeElement;
                if (!active || active === document.body) {
                    anchorRef.current?.focus({ preventScroll: true });
                }
            }
        };
        el.addEventListener('toggle', onToggle);
        return () => el.removeEventListener('toggle', onToggle);
    }, []);

    // Position after the content has mounted, so the measured size is right.
    useLayoutEffect(() => {
        const el = popoverRef.current;
        const anchor = anchorRef.current;
        if (!open || !el || !anchor) return;

        const place = () => {
            // Measure from the corner so the box isn't squeezed by the viewport edge.
            el.style.left = '0px';
            el.style.top = '0px';
            const box = el.getBoundingClientRect();
            const { x, y } = computePosition({
                anchor: anchor.getBoundingClientRect(),
                floating: { width: box.width, height: box.height },
                viewport: {
                    width: document.documentElement.clientWidth,
                    height: document.documentElement.clientHeight,
                },
                side,
                align,
                offset,
            });
            el.style.left = `${Math.round(x)}px`;
            el.style.top = `${Math.round(y)}px`;
            el.dataset.positioned = 'true';
        };

        place();
        window.addEventListener('resize', place);
        window.addEventListener('scroll', place, true);
        const observer = new ResizeObserver(place);
        observer.observe(el);

        return () => {
            window.removeEventListener('resize', place);
            window.removeEventListener('scroll', place, true);
            observer.disconnect();
            delete el.dataset.positioned;
        };
    }, [open, side, align, offset]);

    return (
        <>
            {trigger({
                ref: setAnchor,
                popoverTarget: id,
                popoverTargetAction: 'toggle',
                'aria-haspopup': role,
                'aria-expanded': open,
                'aria-controls': id,
            })}
            <div
                ref={popoverRef}
                id={id}
                popover="auto"
                role={role}
                aria-label={label}
                onKeyDown={onKeyDown}
                className={clsx(
                    'fixed inset-auto m-0 max-h-[calc(100dvh-16px)] min-w-44 overflow-y-auto rounded-md border border-line bg-elevated p-1 text-fg shadow-lg',
                    // Hidden until positioned, so it never flashes in the wrong place.
                    'opacity-0 transition-opacity duration-100 data-[positioned=true]:opacity-100',
                    className,
                )}
            >
                {open && (typeof children === 'function' ? children({ close }) : children)}
            </div>
        </>
    );
}