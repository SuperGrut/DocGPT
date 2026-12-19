'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import clsx from 'clsx';
import { FileStatusIcon, fileViewText } from '@docgpt/react/files/file.status.icon';
import { FileTypeIcon } from '@docgpt/react/files/file.type.icons';
import { buildChatMenuItems } from '@docgpt/frontend/components/layout/sidebar/chat.actions';
import { IconButton } from '@docgpt/react/form/button.1';
import { MoreIcon } from '@docgpt/react/form/icons';
import { Menu } from '@docgpt/react/form/menu';
import { Tooltip } from '@docgpt/react/form/tooltip';
import type { ChatSummary } from '@docgpt/react/helpers/chat/types';
import { deriveFileView } from '@docgpt/react/helpers/files/file.status';
import { mergeRefs } from '@docgpt/react/helpers/merge-refs';
import { useUploadStore } from '@docgpt/react/store/upload.store';

export interface ChatListItemProps {
    chat: ChatSummary;
    active: boolean;
    renaming: boolean;
    onStartRename: () => void;
    onRenameCommit: (title: string) => void;
    onRenameCancel: () => void;
    onDelete: () => void;
}

/** Enter or leaving the field saves, Escape cancels. */
function RenameField({
    initial,
    onCommit,
    onCancel,
}: {
    initial: string;
    onCommit: (title: string) => void;
    onCancel: () => void;
}) {
    const ref = useRef<HTMLInputElement>(null);
    const finished = useRef(false);

    useEffect(() => {
        ref.current?.focus();
        ref.current?.select();
    }, []);

    const finish = (save: boolean) => {
        if (finished.current) return;
        finished.current = true;
        if (save) onCommit(ref.current?.value ?? '');
        else onCancel();
    };

    return (
        <input
            ref={ref}
            defaultValue={initial}
            aria-label="Rename chat"
            maxLength={120}
            onKeyDown={(e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    finish(true);
                } else if (e.key === 'Escape') {
                    e.preventDefault();
                    finish(false);
                }
            }}
            onBlur={() => finish(true)}
            className="min-w-0 flex-1 bg-transparent text-ui text-fg"
        />
    );
}

export function ChatListItem({
    chat,
    active,
    renaming,
    onStartRename,
    onRenameCommit,
    onRenameCancel,
    onDelete,
}: ChatListItemProps) {
    const linkRef = useRef<HTMLAnchorElement>(null);
    const wasRenaming = useRef(false);
    const file = chat.files[0];
    const upload = useUploadStore((s) => (file ? s.uploads[file.id] : undefined));
    const view = deriveFileView({ server: file?.status, upload });

    // Until the backend generates a title, show the file name.
    const title = chat.titleSource === 'pending' ? (file?.name ?? chat.title) : chat.title;
    const fileNames = chat.files.map((f) => f.name).join(', ');
    const statusText = fileViewText(view);
    const icon = file ? <FileStatusIcon ext={file.ext} view={view} /> : <FileTypeIcon ext="" />;

    // After renaming, put keyboard focus back on the row.
    useEffect(() => {
        if (wasRenaming.current && !renaming) linkRef.current?.focus();
        wasRenaming.current = renaming;
    }, [renaming]);

    if (renaming) {
        return (
            <div className="flex h-8 items-center gap-2 rounded-sm bg-active px-2">
                {icon}
                <RenameField initial={title} onCommit={onRenameCommit} onCancel={onRenameCancel} />
            </div>
        );
    }

    const menuItems = buildChatMenuItems(chat, { startRename: onStartRename, remove: onDelete });

    return (
        <div
            className={clsx(
                'group/row flex h-8 items-center rounded-sm transition-colors',
                active ? 'bg-active text-fg' : 'text-fg-2 hover:bg-hover hover:text-fg',
            )}
        >
            <Link
                ref={linkRef}
                href={`/chat/${chat.id}`}
                aria-current={active ? 'page' : undefined}
                className="flex h-full min-w-0 flex-1 items-center gap-2 rounded-sm pl-2 pr-1"
            >
                <Tooltip
                    side="bottom"
                    align="start"
                    content={
                        <div className="flex flex-col gap-0.5">
                            <span className="break-all">{fileNames}</span>
                            {statusText && <span className="text-fg-3">{statusText}</span>}
                        </div>
                    }
                >
                    {(t) => (
                        <span {...t} className="inline-flex">
                            {icon}
                        </span>
                    )}
                </Tooltip>
                <span
                    className={clsx('min-w-0 flex-1 truncate text-ui', chat.titleSource === 'pending' && 'text-fg-3')}
                >
                    {title}
                </span>
                <span className="sr-only">
                    File: {fileNames}.{statusText ? ` ${statusText}.` : ''}
                </span>
            </Link>

            <Tooltip content="More options" side="bottom">
                {(t) => (
                    <Menu
                        label="Chat options"
                        items={menuItems}
                        trigger={(m) => (
                            <IconButton
                                {...t}
                                {...m}
                                ref={mergeRefs(t.ref, m.ref)}
                                label="More options"
                                icon={<MoreIcon />}
                                size="sm"
                                className="mr-1 opacity-0 group-hover/row:opacity-100 group-focus-within/row:opacity-100 aria-expanded:opacity-100 pointer-coarse:opacity-100"
                            />
                        )}
                    />
                )}
            </Tooltip>
        </div>
    );
}