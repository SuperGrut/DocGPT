'use client';

import { Tooltip } from '@docgpt/react/form/tooltip';
import { formatLocator } from '@docgpt/react/helpers/chat/citations';
import type { Citation } from '@docgpt/react/helpers/chat/message.types';

const SNIPPET_MAX = 140;

export function CitationChip({
    citation,
    onOpen,
}: {
    citation: Citation;
    onOpen: (citation: Citation) => void;
}) {
    const label = formatLocator(citation.locator);
    const snippet =
        citation.snippet.length > SNIPPET_MAX
            ? `${citation.snippet.slice(0, SNIPPET_MAX)}…`
            : citation.snippet;

    return (
        <Tooltip
            side="top"
            content={
                <div className="flex flex-col gap-0.5">
                    <span className="font-medium">{label}</span>
                    <span className="text-fg-3">{snippet}</span>
                </div>
            }
        >
            {(t) => (
                <button
                    {...t}
                    type="button"
                    onClick={() => onOpen(citation)}
                    aria-label={`Source ${citation.index}, ${label}`}
                    className="mx-1 inline-flex h-5 min-w-5 -translate-y-px items-center justify-center rounded-xs bg-highlight px-1 align-baseline text-[11px] font-semibold leading-none text-highlight-fg transition-opacity hover:opacity-80"
                >
                    {citation.index}
                </button>
            )}
        </Tooltip>
    );
}