'use client';

import { Children, memo, useMemo, type ReactNode } from 'react';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { CitationChip } from '@docgpt/frontend/components/chat/citation.chip';
import type { Citation } from '@docgpt/react/helpers/chat/message.types';

const REMARK_PLUGINS = [remarkGfm];
// Remote images in model output are not rendered.
const DISALLOWED_ELEMENTS = ['img'];

/** Turns "[1]" in text into a clickable chip, when the message has a matching citation. */
function withCitations(
    children: ReactNode,
    citations: Citation[],
    onOpen: (citation: Citation) => void,
): ReactNode {
    return Children.map(children, (child) => {
        if (typeof child !== 'string') return child;
        const parts = child.split(/(\[\d+\])/g);
        if (parts.length === 1) return child;
        return parts.map((part, i) => {
            const match = /^\[(\d+)\]$/.exec(part);
            const citation = match ? citations.find((c) => c.index === Number(match[1])) : undefined;
            return citation ? <CitationChip key={i} citation={citation} onOpen={onOpen} /> : part;
        });
    });
}

export interface MarkdownProps {
    content: string;
    citations?: Citation[];
    onCitationClick: (citation: Citation) => void;
}

export const Markdown = memo(function Markdown({
    content,
    citations = [],
    onCitationClick,
}: MarkdownProps) {
    const components = useMemo<Components>(() => {
        const wrap = (children: ReactNode) => withCitations(children, citations, onCitationClick);
        return {
            p: ({ children }) => <p className="[&:not(:first-child)]:mt-3">{wrap(children)}</p>,
            strong: ({ children }) => <strong className="font-semibold text-fg">{wrap(children)}</strong>,
            em: ({ children }) => <em>{wrap(children)}</em>,
            h1: ({ children }) => <h3 className="mb-2 mt-5 text-lg font-semibold text-fg">{children}</h3>,
            h2: ({ children }) => <h3 className="mb-2 mt-5 text-chat font-semibold text-fg">{children}</h3>,
            h3: ({ children }) => <h4 className="mb-1.5 mt-4 text-chat font-semibold text-fg">{children}</h4>,
            h4: ({ children }) => <h4 className="mb-1.5 mt-4 text-chat font-medium text-fg">{children}</h4>,
            ul: ({ children }) => (
                <ul className="my-3 flex list-disc flex-col gap-1.5 pl-5 marker:text-fg-4">{children}</ul>
            ),
            ol: ({ children }) => (
                <ol className="my-3 flex list-decimal flex-col gap-1.5 pl-5 marker:text-fg-3">{children}</ol>
            ),
            li: ({ children }) => <li className="pl-1">{wrap(children)}</li>,
            a: ({ href, children }) => (
                <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-fg underline decoration-fg-4 underline-offset-2 hover:decoration-fg"
                >
                    {children}
                </a>
            ),
            blockquote: ({ children }) => (
                <blockquote className="my-3 border-l-2 border-line-strong pl-4 text-fg-2">{children}</blockquote>
            ),
            hr: () => <hr className="my-5 border-line" />,
            pre: ({ children }) => (
                <pre className="my-3 overflow-x-auto rounded-md border border-line bg-panel p-3.5 text-ui leading-relaxed [&_code]:bg-transparent [&_code]:p-0">
                    {children}
                </pre>
            ),
            code: ({ children }) => (
                <code className="rounded-xs bg-active px-1 py-0.5 font-mono text-[0.9em]">{children}</code>
            ),
            table: ({ children }) => (
                <div className="my-3 overflow-x-auto rounded-md border border-line">
                    <table className="w-full text-left text-ui">{children}</table>
                </div>
            ),
            thead: ({ children }) => <thead className="bg-panel">{children}</thead>,
            tr: ({ children }) => <tr className="border-b border-line last:border-b-0">{children}</tr>,
            th: ({ children }) => (
                <th className="px-3 py-2 font-medium text-fg-2">{wrap(children)}</th>
            ),
            td: ({ children }) => <td className="px-3 py-2">{wrap(children)}</td>,
        };
    }, [citations, onCitationClick]);

    return (
        <ReactMarkdown
            remarkPlugins={REMARK_PLUGINS}
            disallowedElements={DISALLOWED_ELEMENTS}
            components={components}
        >
            {content}
        </ReactMarkdown>
    );
});