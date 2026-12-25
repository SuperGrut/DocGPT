'use client';

import { useCallback, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { EmptyState } from '@docgpt/frontend/components/chat/empty.state';
import { FailureCard } from '@docgpt/frontend/components/chat/failure.card';
import { MessageList } from '@docgpt/frontend/components/chat/message.list';
import { ProcessingCard } from '@docgpt/frontend/components/chat/processing.card';
import {
    Composer,
    type ComposerSendPayload,
} from '@docgpt/frontend/components/chat/composer/composer';
import { SidebarToggle } from '@docgpt/frontend/components/layout/sidebar.toggle';
import { PreviewPanel } from '@docgpt/frontend/components/preview/preview.panel';
import { PreviewToggle } from '@docgpt/frontend/components/preview/preview.toggle';
import { FileTypeIcon } from '@docgpt/react/files/file.type.icons';
import { LinkButton } from '@docgpt/react/form/button.1';
import { Skeleton } from '@docgpt/react/form/skelaton';
import { getChatTitle } from '@docgpt/react/helpers/chat/chat.title';
import type { Citation } from '@docgpt/react/helpers/chat/message.types';
import { deriveFileView } from '@docgpt/react/helpers/files/file.status';
import { useChatList } from '@docgpt/react/hooks/use.chat.list';
import { useChatMessages } from '@docgpt/react/hooks/use.chat.message';
import { usePreviewStore } from '@docgpt/react/store/preview.store';
import { useUploadStore } from '@docgpt/react/store/upload.store';

export function ChatPanel({ chatId }: { chatId: string }) {
    const router = useRouter();
    const { chats, isLoading, remove } = useChatList();
    const chat = chats.find((c) => c.id === chatId);
    const file = chat?.files[0];
    const fileId = file?.id;

    const upload = useUploadStore((s) => (file ? s.uploads[file.id] : undefined));
    const view = useMemo(
        () => deriveFileView({ server: file?.status, upload }),
        [file?.status, upload],
    );

    const { messages, isStreaming, send, stop } = useChatMessages(chatId);

    // Tell the preview which file this chat is about, so a target left over from another chat is dropped.
    useEffect(() => {
        if (fileId) usePreviewStore.getState().setFile(fileId);
    }, [fileId]);

    const sendMessage = useCallback(
        ({ text, json }: ComposerSendPayload) => {
            if (!file) return;
            send({ chatId, fileId: file.id, text, json });
        },
        [file, send, chatId],
    );

    const openCitation = useCallback((citation: Citation) => {
        usePreviewStore.getState().openLocator(citation.fileId, citation.locator, citation.snippet);
    }, []);

    // Cancelling an upload stops it and removes the chat that was created for it.
    const cancelUpload = useCallback(() => {
        if (!chat || !file) return;
        useUploadStore.getState().cancelUpload(file.id);
        remove(chat.id);
        router.push('/chat');
    }, [chat, file, remove, router]);

    const blockedReason =
        view.phase === 'uploading' || view.phase === 'processing'
            ? 'Waiting for your file to finish processing. You can type your question now.'
            : view.phase === 'failed'
                ? "This file couldn't be processed, so questions are turned off."
                : null;

    if (isLoading) {
        return (
            <>
                <header className="flex h-12 shrink-0 items-center gap-2 border-b border-line-subtle px-3">
                    <SidebarToggle />
                </header>
                <div
                    aria-hidden="true"
                    className="mx-auto flex w-full max-w-[760px] flex-col gap-4 px-4 py-8"
                >
                    <Skeleton className="ml-auto h-10 w-1/2" />
                    <Skeleton className="h-24 w-full" />
                </div>
            </>
        );
    }

    if (!chat || !file) {
        return (
            <>
                <header className="flex h-12 shrink-0 items-center gap-2 border-b border-line-subtle px-3">
                    <SidebarToggle />
                </header>
                <div className="grid flex-1 place-items-center px-4">
                    <div className="flex flex-col items-center gap-3 text-center">
                        <h1 className="text-chat font-medium text-fg">This chat doesn&apos;t exist</h1>
                        <p className="text-ui text-fg-3">It may have been deleted.</p>
                        <LinkButton href="/chat" variant="secondary">
                            Start a new chat
                        </LinkButton>
                    </div>
                </div>
            </>
        );
    }

    const title = getChatTitle(chat);

    let body;
    if (messages.length > 0) {
        body = (
            <MessageList messages={messages} isStreaming={isStreaming} onCitationClick={openCitation} />
        );
    } else if (view.phase === 'uploading' || view.phase === 'processing') {
        body = (
            <ProcessingCard
                view={view}
                fileName={file.name}
                onCancel={view.phase === 'uploading' ? cancelUpload : undefined}
            />
        );
    } else if (view.phase === 'failed') {
        body = (
            <FailureCard
                view={view}
                fileName={file.name}
                onRetry={upload ? () => useUploadStore.getState().retryUpload(file.id) : undefined}
            />
        );
    } else {
        body = (
            <EmptyState file={file} onPick={(text) => sendMessage({ text, json: textToDoc(text) })} />
        );
    }

    return (
        <div className="flex min-h-0 flex-1">
            <section className="flex min-w-0 flex-1 flex-col">
                <header className="flex h-12 shrink-0 items-center gap-2 border-b border-line-subtle px-3">
                    <SidebarToggle />
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                        <h1 className="truncate text-ui font-medium text-fg">{title}</h1>
                        {title !== file.name && (
                            <span className="hidden min-w-0 items-center gap-1.5 text-small text-fg-3 min-[640px]:flex">
                                <FileTypeIcon ext={file.ext} size={16} />
                                <span className="truncate">{file.name}</span>
                            </span>
                        )}
                    </div>
                    <PreviewToggle />
                </header>

                {body}

                <Composer
                    chatId={chatId}
                    onSend={sendMessage}
                    onStop={() => stop(chatId)}
                    isStreaming={isStreaming}
                    blockedReason={blockedReason}
                />
            </section>

            <PreviewPanel file={file} view={view} />
        </div>
    );
}

/** A plain one-paragraph document, for messages that don't come from the editor (suggested questions). */
function textToDoc(text: string) {
    return {
        type: 'doc',
        content: [{ type: 'paragraph', content: [{ type: 'text', text }] }],
    };
}