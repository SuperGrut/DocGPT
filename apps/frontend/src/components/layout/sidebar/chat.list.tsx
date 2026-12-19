'use client';

import { useMemo } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { ChatListItem } from '@docgpt/frontend/components/layout/sidebar/chat.list.items';
import { Skeleton } from '@docgpt/react/form/skelaton';
import { useChatList } from '@docgpt/react/hooks/use.chat.list';
import { filterChats, groupChats } from '@docgpt/react/helpers/chat/chat.list';
import type { ChatSummary } from '@docgpt/react/helpers/chat/types';
import { useSidebarStore } from '@docgpt/react/store/sidebar.store';
import { toast } from '@docgpt/react/store/toast.store';

export function ChatList() {
    const router = useRouter();
    const pathname = usePathname();
    const { chats, isLoading, rename, remove, restore } = useChatList();
    const search = useSidebarStore((s) => s.search);
    const renamingChatId = useSidebarStore((s) => s.renamingChatId);
    const startRename = useSidebarStore((s) => s.startRename);
    const stopRename = useSidebarStore((s) => s.stopRename);

    const visible = useMemo(() => filterChats(chats, search), [chats, search]);
    const groups = useMemo(() => groupChats(visible), [visible]);

    const handleDelete = (chat: ChatSummary) => {
        remove(chat.id);
        if (pathname === `/chat/${chat.id}`) router.push('/chat');
        toast.show('Chat deleted', {
            action: { label: 'Undo', onClick: () => restore(chat) },
        });
    };

    const handleRenameCommit = (chat: ChatSummary, title: string) => {
        const next = title.trim();
        if (next && next !== chat.title) rename(chat.id, next);
        stopRename();
    };

    if (isLoading) {
        return (
            <div aria-hidden="true" className="flex flex-col gap-1 px-3">
                {Array.from({ length: 6 }, (_, i) => (
                    <Skeleton key={i} className="h-8" />
                ))}
            </div>
        );
    }

    if (chats.length === 0) {
        return (
            <p className="px-4 py-6 text-center text-ui text-fg-3">
                No chats yet. Start one with “New chat”.
            </p>
        );
    }

    if (groups.length === 0) {
        return (
            <p className="px-4 py-6 text-center text-ui text-fg-3">No chats match “{search.trim()}”.</p>
        );
    }

    return (
        <nav aria-label="Chat history" className="flex flex-col gap-4 px-2 pb-3">
            {groups.map((group) => (
                <section key={group.id} aria-labelledby={`chat-group-${group.id}`}>
                    <h2 id={`chat-group-${group.id}`} className="px-2 pb-1 text-small font-medium text-fg-3">
                        {group.label}
                    </h2>
                    <ul className="flex flex-col gap-0.5">
                        {group.chats.map((chat) => (
                            <li key={chat.id}>
                                <ChatListItem
                                    chat={chat}
                                    active={pathname === `/chat/${chat.id}`}
                                    renaming={renamingChatId === chat.id}
                                    onStartRename={() => startRename(chat.id)}
                                    onRenameCommit={(title) => handleRenameCommit(chat, title)}
                                    onRenameCancel={stopRename}
                                    onDelete={() => handleDelete(chat)}
                                />
                            </li>
                        ))}
                    </ul>
                </section>
            ))}
        </nav>
    );
}