'use client';

import { memo, useEffect, useMemo, useRef, useState } from 'react';
import clsx from 'clsx';
import {
    DownloadLink,
    ViewerLoading,
    ViewerMessage,
} from '@docgpt/frontend/components/preview/viewer.states';
import type { ViewerProps } from '@docgpt/react/helpers/files/viewer.types';

const LINE_HEIGHT = 20; // px. Fixed, so the scroll position of any line is known without measuring.
const BLOCK_SIZE = 200;
const MAX_LINES = 20_000;

interface Range {
    from: number;
    to: number;
}

type LoadState =
    | { status: 'loading' }
    | { status: 'error' }
    | { status: 'ready'; lines: string[]; truncated: boolean };

// The browser skips drawing blocks that are off screen (content-visibility), so long files stay smooth.
const TextBlock = memo(function TextBlock({
    start,
    lines,
    range,
}: {
    start: number;
    lines: string[];
    range: Range | null;
}) {
    return (
        <div
            style={{
                contentVisibility: 'auto',
                containIntrinsicSize: `auto ${lines.length * LINE_HEIGHT}px`,
            }}
        >
            {lines.map((line, i) => {
                const number = start + i + 1;
                const highlighted = range !== null && number >= range.from && number <= range.to;
                return (
                    <div
                        key={number}
                        className={clsx('flex items-center', highlighted && 'bg-highlight-soft')}
                        style={{ height: LINE_HEIGHT }}
                    >
                        <span className="w-12 shrink-0 select-none pr-3 text-right text-fg-3">{number}</span>
                        <span className="whitespace-pre pr-4">{line}</span>
                    </div>
                );
            })}
        </div>
    );
});

export function TextViewer({ file, url, locator, locatorNonce }: ViewerProps) {
    const [state, setState] = useState<LoadState>({ status: 'loading' });
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const controller = new AbortController();
        setState({ status: 'loading' });
        fetch(url, { signal: controller.signal })
            .then((response) => {
                if (!response.ok) throw new Error(String(response.status));
                return response.text();
            })
            .then((text) => {
                const all = text.split(/\r\n|\r|\n/);
                const truncated = all.length > MAX_LINES;
                setState({ status: 'ready', lines: truncated ? all.slice(0, MAX_LINES) : all, truncated });
            })
            .catch((error: unknown) => {
                if ((error as { name?: string }).name !== 'AbortError') setState({ status: 'error' });
            });
        return () => controller.abort();
    }, [url]);

    const from = locator?.type === 'lines' ? locator.from : 0;
    const to = locator?.type === 'lines' ? locator.to : 0;
    const range = useMemo<Range | null>(() => (from > 0 ? { from, to } : null), [from, to]);

    // A citation was clicked: scroll so its first line is near the top.
    const ready = state.status === 'ready';
    useEffect(() => {
        if (!ready || range === null) return;
        scrollRef.current?.scrollTo({
            top: Math.max(0, (range.from - 1) * LINE_HEIGHT - 48),
            behavior: 'auto',
        });
        // Runs again only when a citation is clicked (the nonce changes).
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [locatorNonce, ready]);

    const blocks = useMemo(() => {
        if (state.status !== 'ready') return [];
        const result: Array<{ start: number; lines: string[] }> = [];
        for (let start = 0; start < state.lines.length; start += BLOCK_SIZE) {
            result.push({ start, lines: state.lines.slice(start, start + BLOCK_SIZE) });
        }
        return result;
    }, [state]);

    if (state.status === 'loading') return <ViewerLoading />;
    if (state.status === 'error') {
        return (
            <ViewerMessage
                title="We couldn't load this file"
                action={<DownloadLink url={url} fileName={file.name} />}
            >
                It may be damaged or no longer available.
            </ViewerMessage>
        );
    }

    return (
        <div className="flex h-full min-h-0 flex-col">
            <div className="flex h-10 shrink-0 items-center gap-3 border-b border-line-subtle px-3 text-ui text-fg-2">
                <span>{state.lines.length.toLocaleString('en-US')} lines</span>
                {state.truncated && (
                    <span className="text-fg-3">
                        Showing the first {MAX_LINES.toLocaleString('en-US')} lines
                    </span>
                )}
            </div>
            <div ref={scrollRef} className="min-h-0 flex-1 overflow-auto bg-canvas font-mono text-small">
                {blocks.map((block) => {
                    const end = block.start + block.lines.length;
                    const intersects = range !== null && range.to > block.start && range.from <= end;
                    return (
                        <TextBlock
                            key={block.start}
                            start={block.start}
                            lines={block.lines}
                            range={intersects ? range : null}
                        />
                    );
                })}
            </div>
        </div>
    );
}