'use client';

import { useEffect, useRef, useState } from 'react';
import { Message } from '@docgpt/frontend/components/chat/message';
import { Button } from '@docgpt/react/form/button.1';
import { ArrowDownIcon } from '@docgpt/react/form/icons';
import { useStickToBottom } from '@docgpt/react/hooks/use.stick.to.bottom';
import type { ChatMessage, Citation } from '@docgpt/react/helpers/chat/message.types';

export function MessageList({
    messages,
    isStreaming,
    onCitationClick,
}: {
    messages: ChatMessage[];
    isStreaming: boolean;
    onCitationClick: (citation: Citation) => void;
}) {
    const { scrollRef, contentRef, atBottom, scrollToBottom } = useStickToBottom();
    const [announcement, setAnnouncement] = useState('');
    const wasStreaming = useRef(false);
    const last = messages[messages.length - 1];

    // When you send a message, jump to it.
    useEffect(() => {
        if (last?.role === 'user') scrollToBottom('auto');
    }, [last?.id, last?.role, scrollToBottom]);

    // Screen readers hear when an answer starts and finishes, not every chunk of it.
    useEffect(() => {
        if (isStreaming) setAnnouncement('Generating answer…');
        else if (wasStreaming.current) setAnnouncement('Answer ready');
        wasStreaming.current = isStreaming;
    }, [isStreaming]);

    return (
        <div className="relative min-h-0 flex-1">
            <div
                ref={scrollRef}
                role="log"
                aria-label="Conversation"
                aria-live="off"
                className="h-full overflow-y-auto"
            >
                <div
                    ref={contentRef}
                    className="mx-auto flex w-full max-w-[760px] flex-col gap-6 px-4 py-6"
                >
                    {messages.map((message) => (
                        <Message key={message.id} message={message} onCitationClick={onCitationClick} />
                    ))}
                </div>
            </div>

            {!atBottom && (
                <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center">
                    <Button
                        variant="secondary"
                        size="sm"
                        iconLeft={<ArrowDownIcon />}
                        onClick={() => scrollToBottom()}
                        className="pointer-events-auto shadow-md"
                    >
                        Jump to latest
                    </Button>
                </div>
            )}

            <div aria-live="polite" className="sr-only">
                {announcement}
            </div>
        </div>
    );
}