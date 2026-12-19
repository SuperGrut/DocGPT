'use client';

import {
    useCallback,
    useEffect,
    useId,
    useLayoutEffect,
    useRef,
    useState,
    type FocusEvent,
    type KeyboardEvent,
    type PointerEvent,
    type ReactNode,
} from 'react';
import { computePosition, type Align, type Side } from '@docgpt/react/helpers/position';

const OPEN_DELAY = 400;
// If another tooltip just closed, open this one instantly so moving across a toolbar feels smooth.
const WARM_WINDOW = 300;
let lastClosedAt = 0;

export interface TooltipTriggerProps {
    ref: (el: HTMLElement | null) => void;
    'aria-describedby': string | undefined;
    onPointerEnter: (e: PointerEvent<HTMLElement>) => void;
    onPointerLeave: () => void;
    onPointerDown: () => void;
    onFocus: (e: FocusEvent<HTMLElement>) => void;
    onBlur: () => void;
    onKeyDown: (e: KeyboardEvent<HTMLElement>) => void;
}

export interface TooltipProps {
    content: ReactNode;
    /** Render the element the tooltip describes and spread the given props onto it. */
    children: (props: TooltipTriggerProps) => ReactNode;
    side?: Side;
    align?: Align;
}

/**
 * Short, non-interactive hint. Shows on hover after a short delay and on keyboard focus,
 * hides on leave, blur, click, scroll or Escape, and never shows on touch.
 */
export function Tooltip({ content, children, side = 'top', align = 'center' }: TooltipProps) {
    const id = useId();
    const [open, setOpen] = useState(false);
    const anchorRef = useRef<HTMLElement | null>(null);
    const tipRef = useRef<HTMLDivElement>(null);
    const timer = useRef<number | undefined>(undefined);

    const setAnchor = useCallback((el: HTMLElement | null) => {
        anchorRef.current = el;
    }, []);

    const show = useCallback((delay: number) => {
        window.clearTimeout(timer.current);
        const wait = Date.now() - lastClosedAt < WARM_WINDOW ? 0 : delay;
        timer.current = window.setTimeout(() => setOpen(true), wait);
    }, []);

    const hide = useCallback(() => {
        window.clearTimeout(timer.current);
        setOpen(false);
    }, []);

    useEffect(() => () => window.clearTimeout(timer.current), []);

    useLayoutEffect(() => {
        const tip = tipRef.current;
        const anchor = anchorRef.current;
        if (!open || !tip || !anchor) return;

        if (!tip.matches(':popover-open')) tip.showPopover();

        tip.style.left = '0px';
        tip.style.top = '0px';
        const box = tip.getBoundingClientRect();
        const { x, y } = computePosition({
            anchor: anchor.getBoundingClientRect(),
            floating: { width: box.width, height: box.height },
            viewport: {
                width: document.documentElement.clientWidth,
                height: document.documentElement.clientHeight,
            },
            side,
            align,
            offset: 6,
        });
        tip.style.left = `${Math.round(x)}px`;
        tip.style.top = `${Math.round(y)}px`;
        tip.dataset.positioned = 'true';

        const dismiss = () => setOpen(false);
        window.addEventListener('scroll', dismiss, true);
        window.addEventListener('resize', dismiss);
        return () => {
            window.removeEventListener('scroll', dismiss, true);
            window.removeEventListener('resize', dismiss);
            lastClosedAt = Date.now();
        };
    }, [open, side, align]);

    const triggerProps: TooltipTriggerProps = {
        ref: setAnchor,
        'aria-describedby': open ? id : undefined,
        onPointerEnter: (e) => {
            if (e.pointerType === 'touch') return;
            show(OPEN_DELAY);
        },
        onPointerLeave: hide,
        onPointerDown: hide,
        onFocus: (e) => {
            // Only keyboard focus. A mouse click would otherwise pop the tooltip open.
            if (e.currentTarget.matches(':focus-visible')) show(0);
        },
        onBlur: hide,
        onKeyDown: (e) => {
            if (e.key === 'Escape') hide();
        },
    };

    return (
        <>
            {children(triggerProps)}
            {open && (
                <div
                    ref={tipRef}
                    id={id}
                    popover="manual"
                    role="tooltip"
                    className="pointer-events-none fixed inset-auto m-0 max-w-64 overflow-visible rounded-sm border border-line bg-elevated px-2 py-1 text-small text-fg opacity-0 shadow-md transition-opacity duration-100 data-[positioned=true]:opacity-100"
                >
                    {content}
                </div>
            )}
        </>
    );
}