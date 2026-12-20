'use client';

import { useCallback, useEffect, useRef } from 'react';
import { EditorContent, useEditor, useEditorState, type JSONContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { COMPOSER_TOOLS } from '@docgpt/frontend/components/chat/composer/composer.tools';
import { ComposerToolbar } from '@docgpt/frontend/components/chat/composer/composer.toolbar';
import { IconButton } from '@docgpt/react/form/button.1';
import { ArrowUpIcon, StopIcon } from '@docgpt/react/form/icons';
import { Tooltip } from '@docgpt/react/form/tooltip';
import { docToMarkdown } from '@docgpt/react/helpers/chat/serialize';
import { useComposerStore } from '@docgpt/react/store/composer.store';

export interface ComposerSendPayload {
    /** Markdown, for the model and for copying. */
    text: string;
    /** The editor document, to show your formatting as typed. */
    json: JSONContent;
}

export interface ComposerProps {
    chatId: string;
    onSend: (payload: ComposerSendPayload) => void;
    onStop: () => void;
    isStreaming: boolean;
    /** Why sending is off right now. You can still type. */
    blockedReason?: string | null;
    placeholder?: string;
}

// Only paragraphs, line breaks and the three marks. Headings, lists, code and links are off,
// so typing "# " or "- " does not turn into formatting. Pasted text keeps only what is allowed here.
const EXTENSIONS = [
    StarterKit.configure({
        heading: false,
        blockquote: false,
        bulletList: false,
        orderedList: false,
        listItem: false,
        code: false,
        codeBlock: false,
        horizontalRule: false,
        strike: false,
        link: false,
    }),
];

export function Composer({
    chatId,
    onSend,
    onStop,
    isStreaming,
    blockedReason = null,
    placeholder = 'Ask anything about this file',
}: ComposerProps) {
    const setDraft = useComposerStore((s) => s.setDraft);
    const canSend = !blockedReason && !isStreaming;
    const submitRef = useRef<() => void>(() => { });

    const editor = useEditor({
        immediatelyRender: false,
        extensions: EXTENSIONS,
        content: useComposerStore.getState().drafts[chatId] ?? '',
        editorProps: {
            attributes: {
                role: 'textbox',
                'aria-multiline': 'true',
                'aria-label': 'Message',
                class: 'min-h-6 outline-none [&_p+p]:mt-2',
            },
            handleKeyDown: (_view, event) => {
                if (event.key !== 'Enter' || event.shiftKey) return false;
                // Don't send while an input method (Japanese, Chinese, ...) is still composing.
                if (event.isComposing || event.keyCode === 229) return false;
                // On phones, Enter adds a new line and the button sends.
                if (window.matchMedia('(pointer: coarse)').matches) return false;
                event.preventDefault();
                submitRef.current();
                return true;
            },
        },
        onUpdate: ({ editor: current }) => {
            setDraft(chatId, current.isEmpty ? null : current.getJSON());
        },
    });

    const state = useEditorState({
        editor,
        selector: ({ editor: current }) => ({
            hasText: current ? docToMarkdown(current.getJSON()) !== '' : false,
            isEmptyDoc: current ? current.isEmpty : true,
            active: current
                ? Object.fromEntries(COMPOSER_TOOLS.map((tool) => [tool.id, tool.isActive(current)]))
                : ({} as Record<string, boolean>),
        }),
    });

    const submit = useCallback(() => {
        if (!editor || !canSend) return;
        const json = editor.getJSON();
        const text = docToMarkdown(json);
        if (!text) return;
        onSend({ text, json });
        editor.commands.clearContent();
        setDraft(chatId, null);
        editor.commands.focus();
    }, [editor, canSend, onSend, setDraft, chatId]);

    // The editor's key handler is created once, so it reads the latest submit through a ref.
    useEffect(() => {
        submitRef.current = submit;
    }, [submit]);

    // On computers with a mouse, start with the cursor in the box. On phones, don't open the keyboard.
    useEffect(() => {
        if (editor && window.matchMedia('(pointer: fine)').matches) {
            editor.commands.focus('end');
        }
    }, [editor]);

    return (
        <div className="mx-auto w-full max-w-[760px] px-4 pb-4">
            {blockedReason && <p className="mb-2 px-1 text-small text-fg-3">{blockedReason}</p>}

            <div className="rounded-lg border border-line bg-surface transition-colors focus-within:border-brand">
                <div
                    className="relative cursor-text px-3.5 pb-1 pt-3 text-chat text-fg"
                    onClick={() => editor?.chain().focus().run()}
                >
                    {state?.isEmptyDoc !== false && (
                        <span
                            aria-hidden="true"
                            className="pointer-events-none absolute left-3.5 top-3 text-chat text-fg-3"
                        >
                            {placeholder}
                        </span>
                    )}
                    <EditorContent editor={editor} className="max-h-48 overflow-y-auto" />
                </div>

                <div className="flex items-center gap-2 px-2 pb-2">
                    <ComposerToolbar editor={editor} active={state?.active ?? {}} />
                    <div className="ml-auto">
                        {isStreaming ? (
                            <Tooltip content="Stop generating" side="top">
                                {(t) => (
                                    <IconButton
                                        {...t}
                                        label="Stop generating"
                                        icon={<StopIcon />}
                                        variant="secondary"
                                        onClick={onStop}
                                    />
                                )}
                            </Tooltip>
                        ) : (
                            <Tooltip content="Send message" side="top">
                                {(t) => (
                                    <IconButton
                                        {...t}
                                        label="Send message"
                                        icon={<ArrowUpIcon />}
                                        variant="primary"
                                        disabled={!canSend || !state?.hasText}
                                        onClick={submit}
                                    />
                                )}
                            </Tooltip>
                        )}
                    </div>
                </div>
            </div>

            <p className="mt-2 text-center text-small text-fg-3">
                DocGPT answers from your file and can make mistakes. Check the sources.
            </p>
        </div>
    );
}