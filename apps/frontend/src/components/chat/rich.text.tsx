import { Fragment, type ReactNode } from 'react';
import type { JSONContent } from '@tiptap/react';

function renderInline(nodes: JSONContent[] = []): ReactNode[] {
    return nodes.map((node, i) => {
        if (node.type === 'hardBreak') return <br key={i} />;
        let element: ReactNode = node.text ?? '';
        for (const mark of node.marks ?? []) {
            if (mark.type === 'bold') element = <strong>{element}</strong>;
            else if (mark.type === 'italic') element = <em>{element}</em>;
            else if (mark.type === 'underline') element = <u>{element}</u>;
        }
        return <Fragment key={i}>{element}</Fragment>;
    });
}

/** Shows your own message with the formatting you typed. Built from React elements, never raw HTML. */
export function RichText({ doc }: { doc: JSONContent }) {
    return (
        <>
            {(doc.content ?? []).map((block, i) => (
                <p key={i} className="whitespace-pre-wrap break-words [&:not(:first-child)]:mt-2">
                    {renderInline(block.content)}
                </p>
            ))}
        </>
    );
}