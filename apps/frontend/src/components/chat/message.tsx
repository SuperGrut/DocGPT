'use client';

import { memo } from 'react';
import { MessageActions } from '@docgpt/frontend/components/chat/message.actions';
import { Markdown } from '@docgpt/frontend/components/chat/markdown';
import { RichText } from '@docgpt/frontend/components/chat/rich.text';
import { Alert } from '@docgpt/react/form/alert';
import { Button } from '@docgpt/react/form/button.1';
import type { ChatMessage, Citation } from '@docgpt/react/helpers/chat/message.types';
import { toast } from '@docgpt/react/store/toast.store';

const UserMessage = memo(function UserMessage({ message }: { message: ChatMessage }) {
    return (
        <article aria-label="Your message" className="group/message flex flex-col items-end gap-1.5">
            <div className="max-w-[85%] rounded-lg border border-line-subtle bg-surface px-3.5 py-2.5 text-chat leading-relaxed text-fg">
                {message.contentJson ? (
                    <RichText doc={message.contentJson} />
                ) : (
                    <p className="whitespace-pre-wrap break-words">{message.content}</p>
                )}
            </div>
            <MessageActions message={message} align="end" />
        </article>
    );
});

const AssistantMessage = memo(function AssistantMessage({
    message,
    onCitationClick,
}: {
    message: ChatMessage;
    onCitationClick: (citation: Citation) => void;
}) {
    const waiting = message.status === 'streaming' && message.content === '';

    return (
        <article
            aria-label="Assistant message"
            aria-busy={message.status === 'streaming'}
            className="group/message flex flex-col gap-1.5"
        >
            {waiting ? (
                <p className="animate-pulse text-chat text-fg-3 motion-reduce:animate-none">Thinking…</p>
            ) : (
                <div className="text-chat leading-relaxed text-fg">
                    <Markdown
                        content={message.content}
                        citations={message.citations}
                        onCitationClick={onCitationClick}
                    />
                </div>
            )}
            {message.status === 'stopped' && <p className="text-small text-fg-3">Stopped</p>}
            {message.status === 'error' && (
                <Alert
                    variant="error"
                    title="We couldn't generate an answer"
                    action={
                        <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => toast.show("Retrying isn't connected yet.")}
                        >
                            Try again
                        </Button>
                    }
                />
            )}
            <MessageActions message={message} />
        </article>
    );
});

export function Message({
    message,
    onCitationClick,
}: {
    message: ChatMessage;
    onCitationClick: (citation: Citation) => void;
}) {
    return message.role === 'user' ? (
        <UserMessage message={message} />
    ) : (
        <AssistantMessage message={message} onCitationClick={onCitationClick} />
    );
}