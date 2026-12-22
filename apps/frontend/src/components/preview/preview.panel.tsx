'use client';

import { useEffect, useState, type KeyboardEvent, type PointerEvent, useRef } from 'react';
import clsx from 'clsx';
import { VIEWERS } from '@docgpt/frontend/components/preview/viewer.registry';
import {
    UnsupportedViewer,
    ViewerLoading,
    ViewerMessage,
} from '@docgpt/frontend/components/preview/viewer.states';
import { FileTypeIcon } from '@docgpt/react/files/file.type.icons';
import { IconButton } from '@docgpt/react/form/button.1';
import { CloseIcon, DownloadIcon } from '@docgpt/react/form/icons';
import { Tooltip } from '@docgpt/react/form/tooltip';
import type { ChatFile } from '@docgpt/react/helpers/chat/types';
import type { FileView } from '@docgpt/react/helpers/files/file.status';
import { useFilePreview } from '@docgpt/react/hooks/use.file.preview';
import { useMediaQuery } from '@docgpt/react/hooks/use.media.query';
import {
    PREVIEW_MAX_WIDTH,
    PREVIEW_MIN_WIDTH,
    PREVIEW_WIDE_QUERY,
    usePreviewStore,
} from '@docgpt/react/store/preview.store';

const KEY_STEP = 16;

const clampWidth = (width: number) =>
    Math.max(
        PREVIEW_MIN_WIDTH,
        Math.min(width, PREVIEW_MAX_WIDTH, Math.floor(window.innerWidth * 0.7)),
    );

export function PreviewPanel({ file, view }: { file: ChatFile; view: FileView }) {
    const isWide = useMediaQuery(PREVIEW_WIDE_QUERY);
    const collapsed = usePreviewStore((s) => s.collapsed);
    const overlayOpen = usePreviewStore((s) => s.overlayOpen);
    const width = usePreviewStore((s) => s.width);
    const locator = usePreviewStore((s) => s.locator);
    const snippet = usePreviewStore((s) => s.snippet);
    const locatorNonce = usePreviewStore((s) => s.locatorNonce);
    const hide = usePreviewStore((s) => s.hide);
    const setWidth = usePreviewStore((s) => s.setWidth);

    const preview = useFilePreview(file);
    const [dragWidth, setDragWidth] = useState<number | null>(null);
    const drag = useRef<{ startX: number; startWidth: number } | null>(null);

    const visible = isWide ? !collapsed : overlayOpen;
    const panelWidth = dragWidth ?? width;

    // Load the remembered width and collapsed state after the first render.
    useEffect(() => {
        void usePreviewStore.persist.rehydrate();
    }, []);

    // The slide-over closes with Escape.
    useEffect(() => {
        if (isWide || !overlayOpen) return;
        const onKeyDown = (e: globalThis.KeyboardEvent) => {
            if (e.key === 'Escape') hide();
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [isWide, overlayOpen, hide]);

    const onHandlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = { startX: e.clientX, startWidth: panelWidth };
    };
    const onHandlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
        if (!drag.current) return;
        // The panel is on the right, so dragging left makes it wider.
        setDragWidth(clampWidth(drag.current.startWidth + (drag.current.startX - e.clientX)));
    };
    const onHandlePointerUp = () => {
        if (drag.current && dragWidth !== null) setWidth(dragWidth);
        drag.current = null;
        setDragWidth(null);
    };
    const onHandleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
        const step = e.shiftKey ? KEY_STEP * 3 : KEY_STEP;
        let next: number | null = null;
        if (e.key === 'ArrowLeft') next = panelWidth + step;
        else if (e.key === 'ArrowRight') next = panelWidth - step;
        else if (e.key === 'Home') next = PREVIEW_MIN_WIDTH;
        else if (e.key === 'End') next = PREVIEW_MAX_WIDTH;
        if (next === null) return;
        e.preventDefault();
        setWidth(clampWidth(next));
    };

    let body;
    if (!view.canPreview) {
        body = (
            <ViewerMessage title="Preview not ready yet">
                The file appears here once the upload finishes.
            </ViewerMessage>
        );
    } else if (preview.isLoading) {
        body = <ViewerLoading />;
    } else {
        const Viewer = preview.kind ? VIEWERS[preview.kind] : undefined;
        body =
            Viewer && preview.url ? (
                <Viewer
                    file={file}
                    url={preview.url}
                    locator={locator}
                    snippet={snippet}
                    locatorNonce={locatorNonce}
                />
            ) : (
                <UnsupportedViewer file={file} url={preview.url} />
            );
    }

    return (
        <>
            {!isWide && visible && (
                <div aria-hidden="true" onClick={hide} className="fixed inset-0 z-30 bg-black/50" />
            )}
            <aside
                aria-label="File preview"
                inert={!visible}
                style={isWide ? { width: panelWidth, maxWidth: '70vw' } : undefined}
                className={clsx(
                    visible ? 'flex' : 'hidden',
                    'min-h-0 shrink-0 flex-col border-l border-line-subtle bg-panel',
                    isWide
                        ? 'relative'
                        : 'fixed inset-y-0 right-0 z-40 w-[min(100vw,560px)] shadow-lg',
                )}
            >
                {isWide && (
                    <div
                        role="separator"
                        aria-orientation="vertical"
                        aria-label="Resize file preview"
                        aria-valuenow={Math.round(panelWidth)}
                        aria-valuemin={PREVIEW_MIN_WIDTH}
                        aria-valuemax={PREVIEW_MAX_WIDTH}
                        tabIndex={0}
                        onPointerDown={onHandlePointerDown}
                        onPointerMove={onHandlePointerMove}
                        onPointerUp={onHandlePointerUp}
                        onKeyDown={onHandleKeyDown}
                        className="absolute inset-y-0 left-0 z-10 w-1.5 -translate-x-1/2 cursor-col-resize touch-none transition-colors hover:bg-brand/40 focus-visible:bg-brand/60"
                    />
                )}

                <header className="flex h-12 shrink-0 items-center gap-2 border-b border-line-subtle pl-3 pr-2">
                    <FileTypeIcon ext={file.ext} />
                    <span className="min-w-0 flex-1 truncate text-ui font-medium text-fg">{file.name}</span>
                    {preview.url && (
                        <Tooltip content="Download" side="bottom">
                            {(t) => (
                                <a
                                    {...t}
                                    href={preview.url ?? undefined}
                                    download={file.name}
                                    aria-label="Download file"
                                    className="inline-flex size-7 items-center justify-center rounded-sm text-fg-2 transition-colors hover:bg-hover hover:text-fg"
                                >
                                    <DownloadIcon />
                                </a>
                            )}
                        </Tooltip>
                    )}
                    <Tooltip content="Hide file" side="bottom">
                        {(t) => (
                            <IconButton {...t} label="Hide file" icon={<CloseIcon />} size="sm" onClick={hide} />
                        )}
                    </Tooltip>
                </header>

                <div className="min-h-0 flex-1">{body}</div>
            </aside>
        </>
    );
}