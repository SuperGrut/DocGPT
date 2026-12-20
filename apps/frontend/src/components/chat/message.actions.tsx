'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import clsx from 'clsx';
import { IconButton } from '@docgpt/react/form/button.1';
import { CheckIcon, CopyIcon } from '@docgpt/react/form/icons';
import { Tooltip } from '@docgpt/react/form/tooltip';
import type { ChatMessage } from '@docgpt/react/helpers/chat/message.types';
import { toast } from '@docgpt/react/store/toast.store';

interface MessageAction {
    id: string;
    label: string;
    icon: ReactNode;
    /** Shown briefly after the action ran, e.g. "Copied". */
    doneLabel?: string;
    errorMessage?: string;
    roles: ReadonlyArray<ChatMessage['role']>;
    isVisible?: (message: ChatMessage) => boolean;
    run: (message: ChatMessage) => Promise<void> | void;
}

/** To add Like, Dislike or Read aloud later, add one entry here. Nothing else changes. */
const MESSAGE_ACTIONS: MessageAction[] = [
    {
        id: 'copy',
        label: 'Copy',
        doneLabel: 'Copied',
        errorMessage: "Couldn't copy to the clipboard.",
        icon: <CopyIcon />,
        roles: ['user', 'assistant'],
        isVisible: (message) => message.content.length > 0 && message.status !== 'streaming',
        run: async (message) => {
            await navigator.clipboard.writeText(message.content);
        },
    },
];

function ActionButton({ action, message }: { action: MessageAction; message: ChatMessage }) {
    const [done, setDone] = useState(false);
    const timer = useRef<number | undefined>(undefined);

    useEffect(() => () => window.clearTimeout(timer.current), []);

    const run = async () => {
        try {
            await action.run(message);
            if (action.doneLabel) {
                setDone(true);
                window.clearTimeout(timer.current);
                timer.current = window.setTimeout(() => setDone(false), 1500);
            }
        } catch {
            toast.error(action.errorMessage ?? "That didn't work. Please try again.");
        }
    };

    const label = done && action.doneLabel ? action.doneLabel : action.label;

    return (
        <>
            <Tooltip content={label} side="bottom">
                {(t) => (
                    <IconButton
                        {...t}
                        label={label}
                        icon={done ? <CheckIcon /> : action.icon}
                        size="sm"
                        onClick={run}
                    />
                )}
            </Tooltip>
            <span role="status" className="sr-only">
                {done ? action.doneLabel : ''}
            </span>
        </>
    );
}

/** Appears on hover or keyboard focus, and always on touch screens. */
export function MessageActions({
    message,
    align = 'start',
}: {
    message: ChatMessage;
    align?: 'start' | 'end';
}) {
    const actions = MESSAGE_ACTIONS.filter(
        (a) => a.roles.includes(message.role) && (a.isVisible?.(message) ?? true),
    );
    if (actions.length === 0) return null;

    return (
        <div
            role="group"
            aria-label="Message actions"
            className={clsx(
                'flex gap-0.5 opacity-0 transition-opacity group-hover/message:opacity-100 group-focus-within/message:opacity-100 pointer-coarse:opacity-100',
                align === 'end' && 'justify-end',
            )}
        >
            {actions.map((action) => (
                <ActionButton key={action.id} action={action} message={message} />
            ))}
        </div>
    );
}