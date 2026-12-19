'use client';

import { useEffect, useRef, type KeyboardEvent, type ReactNode } from 'react';
import clsx from 'clsx';
import {
    Popover,
    type PopoverTriggerProps,
} from '@docgpt/react/form/popover';
import type { Align, Side } from '@docgpt/react/helpers/position';

export interface MenuActionItem {
    type?: 'item';
    id: string;
    label: string;
    icon?: ReactNode;
    /** Display-only hint such as "Ctrl+K". It does not bind the key. */
    shortcut?: string;
    destructive?: boolean;
    disabled?: boolean;
    onSelect: () => void;
}

export interface MenuSeparatorItem {
    type: 'separator';
    id: string;
}

export interface MenuLabelItem {
    type: 'label';
    id: string;
    label: string;
}

// A discriminated union, so a 'submenu' type can be added later (e.g. "Move to project")
// without changing how existing menus are written.
export type MenuItem = MenuActionItem | MenuSeparatorItem | MenuLabelItem;

export interface MenuProps {
    items: MenuItem[];
    /** Accessible name of the menu, e.g. "Chat options". */
    label: string;
    trigger: (props: PopoverTriggerProps) => ReactNode;
    side?: Side;
    align?: Align;
    onOpenChange?: (open: boolean) => void;
}

const ITEM_SELECTOR = 'button[role="menuitem"]:not(:disabled)';

function MenuItems({ items, close }: { items: MenuItem[]; close: () => void }) {
    const listRef = useRef<HTMLDivElement>(null);

    // Items only mount while the menu is open, so this runs on every open.
    useEffect(() => {
        listRef.current?.querySelector<HTMLElement>(ITEM_SELECTOR)?.focus({ preventScroll: true });
    }, []);

    return (
        <div ref={listRef} className="flex flex-col">
            {items.map((item) => {
                if (item.type === 'separator') {
                    return <div key={item.id} role="separator" className="my-1 h-px bg-line" />;
                }
                if (item.type === 'label') {
                    return (
                        <div key={item.id} className="px-2 pb-1 pt-1.5 text-small text-fg-3">
                            {item.label}
                        </div>
                    );
                }
                return (
                    <button
                        key={item.id}
                        type="button"
                        role="menuitem"
                        tabIndex={-1}
                        disabled={item.disabled}
                        onClick={() => {
                            close();
                            item.onSelect();
                        }}
                        className={clsx(
                            'flex h-8 w-full items-center gap-2 rounded-xs px-2 text-ui -outline-offset-2',
                            'disabled:cursor-not-allowed disabled:opacity-50',
                            item.destructive
                                ? 'text-danger hover:bg-danger/10 focus-visible:bg-danger/10'
                                : 'text-fg-2 hover:bg-hover hover:text-fg focus-visible:bg-hover focus-visible:text-fg',
                        )}
                    >
                        {item.icon && (
                            <span
                                aria-hidden="true"
                                className={clsx(
                                    'flex size-4 shrink-0 items-center justify-center',
                                    item.destructive ? 'text-danger' : 'text-fg-3',
                                )}
                            >
                                {item.icon}
                            </span>
                        )}
                        <span className="flex-1 truncate text-left">{item.label}</span>
                        {item.shortcut && <kbd className="font-sans text-small text-fg-3">{item.shortcut}</kbd>}
                    </button>
                );
            })}
        </div>
    );
}

/** Dropdown menu: arrow keys, Home/End, Tab and Escape close it, items run `onSelect` then close. */
export function Menu({ items, label, trigger, side = 'bottom', align = 'end', onOpenChange }: MenuProps) {
    const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
        const enabled = Array.from(e.currentTarget.querySelectorAll<HTMLElement>(ITEM_SELECTOR));
        if (enabled.length === 0) return;
        const index = enabled.indexOf(document.activeElement as HTMLElement);

        let next: HTMLElement | undefined;
        switch (e.key) {
            case 'ArrowDown':
                next = enabled[index + 1 >= enabled.length ? 0 : index + 1];
                break;
            case 'ArrowUp':
                next = enabled[index <= 0 ? enabled.length - 1 : index - 1];
                break;
            case 'Home':
                next = enabled[0];
                break;
            case 'End':
                next = enabled[enabled.length - 1];
                break;
            case 'Tab':
                e.preventDefault();
                e.currentTarget.hidePopover();
                return;
            default:
                return;
        }
        e.preventDefault();
        next?.focus();
    };

    return (
        <Popover
            role="menu"
            label={label}
            side={side}
            align={align}
            trigger={trigger}
            onOpenChange={onOpenChange}
            onKeyDown={onKeyDown}
        >
            {({ close }) => <MenuItems items={items} close={close} />}
        </Popover>
    );
}