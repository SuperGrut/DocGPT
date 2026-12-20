'use client';

import type { Editor } from '@tiptap/react';
import { COMPOSER_TOOLS } from '@docgpt/frontend/components/chat/composer/composer.tools';
import { IconButton } from '@docgpt/react/form/button.1';
import { Tooltip } from '@docgpt/react/form/tooltip';
import { formatShortcut } from '@docgpt/react/form/shortcut';

export function ComposerToolbar({
    editor,
    active,
}: {
    editor: Editor | null;
    /** Which tools are on for the current selection, by tool id. */
    active: Record<string, boolean>;
}) {
    return (
        <div role="group" aria-label="Formatting" className="flex items-center gap-0.5">
            {COMPOSER_TOOLS.map((tool) => {
                const isOn = active[tool.id] ?? false;
                return (
                    <Tooltip
                        key={tool.id}
                        side="top"
                        content={
                            <span>
                                {tool.label}
                                {tool.shortcut && (
                                    <span className="ml-2 text-fg-3">{formatShortcut(tool.shortcut)}</span>
                                )}
                            </span>
                        }
                    >
                        {(t) => (
                            <IconButton
                                {...t}
                                label={tool.label}
                                icon={tool.icon}
                                size="sm"
                                aria-pressed={isOn}
                                disabled={!editor || tool.isEnabled?.(editor) === false}
                                // Keep the text selection: a click on a button must not take focus from the editor.
                                onMouseDown={(e) => e.preventDefault()}
                                onClick={() => editor && tool.run(editor)}
                                className={isOn ? 'bg-active text-fg' : undefined}
                            />
                        )}
                    </Tooltip>
                );
            })}
        </div>
    );
}