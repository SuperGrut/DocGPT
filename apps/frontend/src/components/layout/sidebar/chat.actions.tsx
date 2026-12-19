import type { ReactNode } from 'react';
import type { MenuItem } from '@docgpt/react/form/menu';
import { PencilIcon, TrashIcon } from '@docgpt/react/form/icons';
import type { ChatSummary } from '@docgpt/react/helpers/chat/types';

/** What an action may do. The row provides these. */
export interface ChatActionContext {
    startRename: () => void;
    remove: () => void;
}

interface ChatAction {
    id: string;
    label: string;
    icon: ReactNode;
    /** Sections are separated by a divider, in the order of SECTION_ORDER. */
    section: 'primary' | 'manage' | 'danger';
    destructive?: boolean;
    isVisible?: (chat: ChatSummary) => boolean;
    isDisabled?: (chat: ChatSummary) => boolean;
    run: (chat: ChatSummary, ctx: ChatActionContext) => void;
}

const SECTION_ORDER = ['primary', 'manage', 'danger'] as const;

/** To add Pin, Move to project or Add to group, add one entry here. Nothing else changes. */
export const CHAT_ACTIONS: ChatAction[] = [
    {
        id: 'rename',
        label: 'Rename',
        icon: <PencilIcon />,
        section: 'primary',
        run: (_chat, ctx) => ctx.startRename(),
    },
    {
        id: 'delete',
        label: 'Delete',
        icon: <TrashIcon />,
        section: 'danger',
        destructive: true,
        run: (_chat, ctx) => ctx.remove(),
    },
];

export function buildChatMenuItems(chat: ChatSummary, ctx: ChatActionContext): MenuItem[] {
    const items: MenuItem[] = [];
    for (const section of SECTION_ORDER) {
        const actions = CHAT_ACTIONS.filter(
            (a) => a.section === section && (a.isVisible?.(chat) ?? true),
        );
        if (actions.length === 0) continue;
        if (items.length > 0) items.push({ type: 'separator', id: `separator-${section}` });
        for (const action of actions) {
            items.push({
                id: action.id,
                label: action.label,
                icon: action.icon,
                destructive: action.destructive,
                disabled: action.isDisabled?.(chat),
                onSelect: () => action.run(chat, ctx),
            });
        }
    }
    return items;
}