'use client';

import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import clsx from 'clsx';
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/TextLayer.css';
import {
    DownloadLink,
    ViewerLoading,
    ViewerMessage,
} from '@docgpt/frontend/components/preview/viewer.states';
import { Button, IconButton } from '@docgpt/react/form/button.1';
import {
    ChevronLeftIcon,
    ChevronRightIcon,
    MinusIcon,
    PlusIcon,
} from '@docgpt/react/form/icons';
import { findSnippetItemIndices } from '@docgpt/react/helpers/files/snippet.match';
import type { ViewerProps } from '@docgpt/react/helpers/files/viewer.types';

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    'pdfjs-dist/build/pdf.worker.min.mjs',
    import.meta.url,
).toString();

const ZOOMS = [0.5, 0.75, 1, 1.25, 1.5, 2];
const DEFAULT_ZOOM = 2;
const PADDING = 16;
const GAP = 12;
const EMPTY: ReadonlySet<number> = new Set();

const escapeHtml = (text: string) =>
    text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');

interface SlotProps {
    page: number;
    width: number;
    /** Height of an empty page, so the scrollbar is right before pages are drawn. */
    height: number;
    /** The scrolling container. Pages are drawn only when close to it. */
    root: HTMLElement | null;
    highlight: string | null;
    flash: boolean;
    register: (page: number, node: HTMLDivElement | null) => void;
}

const PdfPageSlot = memo(function PdfPageSlot({
    page,
    width,
    height,
    root,
    highlight,
    flash,
    register,
}: SlotProps) {
    const nodeRef = useRef<HTMLDivElement | null>(null);
    const [near, setNear] = useState(page <= 2);
    const [items, setItems] = useState<string[]>([]);

    const setNode = useCallback(
        (node: HTMLDivElement | null) => {
            nodeRef.current = node;
            register(page, node);
        },
        [page, register],
    );

    // Draw the page only while it is near the visible area, and release it when far away.
    useEffect(() => {
        const node = nodeRef.current;
        if (!node || !root) return;
        const observer = new IntersectionObserver(([entry]) => setNear(entry.isIntersecting), {
            root,
            rootMargin: '1200px 0px',
        });
        observer.observe(node);
        return () => observer.disconnect();
    }, [root]);

    const matched = useMemo(
        () => (highlight && items.length > 0 ? findSnippetItemIndices(items, highlight) : EMPTY),
        [items, highlight],
    );

    // The text layer inserts this as HTML, so the text is escaped first.
    const renderText = useCallback(
        ({ str, itemIndex }: { str: string; itemIndex: number }) =>
            matched.has(itemIndex)
                ? `<mark style="background:var(--highlight);color:transparent;border-radius:2px;mix-blend-mode:multiply">${escapeHtml(str)}</mark>`
                : escapeHtml(str),
        [matched],
    );

    return (
        <div
            ref={setNode}
            style={{ width, minHeight: height }}
            className={clsx(
                'relative mx-auto shrink-0 rounded-sm bg-white shadow-md',
                flash && 'outline outline-2 outline-offset-2 outline-[var(--highlight)]',
            )}
        >
            {near && (
                <Page
                    pageNumber={page}
                    width={width}
                    renderAnnotationLayer={false}
                    loading={null}
                    customTextRenderer={matched.size > 0 ? renderText : undefined}
                    onGetTextSuccess={(content) =>
                        setItems(content.items.map((item) => ('str' in item ? item.str : '')))
                    }
                />
            )}
        </div>
    );
});

function LoadError({ url, fileName }: { url: string; fileName: string }) {
    return (
        <ViewerMessage
            title="We couldn't load this file"
            action={<DownloadLink url={url} fileName={fileName} />}
        >
            It may be damaged or no longer available.
        </ViewerMessage>
    );
}

export function PdfViewer({ file, url, locator, snippet, locatorNonce }: ViewerProps) {
    const slotRefs = useRef<Map<number, HTMLDivElement>>(new Map());
    const [scrollEl, setScrollEl] = useState<HTMLDivElement | null>(null);
    const [numPages, setNumPages] = useState(0);
    const [ratio, setRatio] = useState(1.294); // page height / width. Replaced by the real value once loaded.
    const [containerWidth, setContainerWidth] = useState(0);
    const [zoomIndex, setZoomIndex] = useState(DEFAULT_ZOOM);
    const [currentPage, setCurrentPage] = useState(1);
    const [flashPage, setFlashPage] = useState<number | null>(null);

    const pageWidth = Math.max(0, Math.floor((containerWidth - PADDING * 2) * ZOOMS[zoomIndex]));
    const slotHeight = Math.round(pageWidth * ratio);

    const register = useCallback((page: number, node: HTMLDivElement | null) => {
        if (node) slotRefs.current.set(page, node);
        else slotRefs.current.delete(page);
    }, []);

    // Follow the panel's width, including while it is dragged.
    useEffect(() => {
        if (!scrollEl) return;
        const observer = new ResizeObserver(() => setContainerWidth(scrollEl.clientWidth));
        observer.observe(scrollEl);
        setContainerWidth(scrollEl.clientWidth);
        return () => observer.disconnect();
    }, [scrollEl]);

    const scrollToPage = useCallback(
        (page: number, behavior: ScrollBehavior = 'smooth') => {
            const slot = slotRefs.current.get(page);
            if (!scrollEl || !slot) return;
            const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            scrollEl.scrollTo({
                top: slot.offsetTop - PADDING / 2,
                behavior: reduceMotion ? 'auto' : behavior,
            });
        },
        [scrollEl],
    );

    // Work out which page is at the top while scrolling.
    useEffect(() => {
        if (!scrollEl || numPages === 0) return;
        let frame = 0;
        const update = () => {
            frame = 0;
            const probe = scrollEl.scrollTop + scrollEl.clientHeight / 3;
            let found = 1;
            for (let page = 1; page <= numPages; page++) {
                const slot = slotRefs.current.get(page);
                if (!slot) continue;
                if (slot.offsetTop <= probe) found = page;
                else break;
            }
            setCurrentPage(found);
        };
        const onScroll = () => {
            if (!frame) frame = requestAnimationFrame(update);
        };
        scrollEl.addEventListener('scroll', onScroll, { passive: true });
        update();
        return () => {
            scrollEl.removeEventListener('scroll', onScroll);
            cancelAnimationFrame(frame);
        };
    }, [scrollEl, numPages]);

    const targetPage =
        locator?.type === 'page' && numPages > 0
            ? Math.min(Math.max(1, locator.page), numPages)
            : null;

    // A citation was clicked: go to its page and flash it.
    const ready = numPages > 0 && pageWidth > 0;
    useEffect(() => {
        if (!ready || targetPage === null) return;
        scrollToPage(targetPage);
        setFlashPage(targetPage);
        const timer = window.setTimeout(() => setFlashPage(null), 1600);
        return () => window.clearTimeout(timer);
        // Runs again only when a citation is clicked (the nonce changes), not whenever its data does.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [locatorNonce, ready]);

    const changeZoom = (next: number) => {
        const target = Math.min(ZOOMS.length - 1, Math.max(0, next));
        if (target === zoomIndex) return;
        setZoomIndex(target);
        // Stay on the same page after the pages change size.
        requestAnimationFrame(() => scrollToPage(currentPage, 'auto'));
    };

    const handleLoad = async (pdf: {
        numPages: number;
        getPage: (page: number) => Promise<{
            getViewport: (options: { scale: number }) => { width: number; height: number };
        }>;
    }) => {
        setNumPages(pdf.numPages);
        try {
            const first = await pdf.getPage(1);
            const viewport = first.getViewport({ scale: 1 });
            setRatio(viewport.height / viewport.width);
        } catch {
            // Keep the default page shape.
        }
    };

    const pages = useMemo(() => Array.from({ length: numPages }, (_, i) => i + 1), [numPages]);

    return (
        <div className="flex h-full min-h-0 flex-col">
            <div className="flex h-10 shrink-0 items-center gap-1 border-b border-line-subtle px-2">
                <IconButton
                    label="Previous page"
                    icon={<ChevronLeftIcon />}
                    size="sm"
                    disabled={numPages === 0 || currentPage <= 1}
                    onClick={() => scrollToPage(currentPage - 1)}
                />
                <span aria-live="polite" className="min-w-24 text-center text-ui text-fg-2">
                    {numPages > 0 ? `Page ${currentPage} of ${numPages}` : 'Loading…'}
                </span>
                <IconButton
                    label="Next page"
                    icon={<ChevronRightIcon />}
                    size="sm"
                    disabled={numPages === 0 || currentPage >= numPages}
                    onClick={() => scrollToPage(currentPage + 1)}
                />
                <div className="ml-auto flex items-center gap-1">
                    <IconButton
                        label="Zoom out"
                        icon={<MinusIcon />}
                        size="sm"
                        disabled={zoomIndex === 0}
                        onClick={() => changeZoom(zoomIndex - 1)}
                    />
                    <Button
                        variant="ghost"
                        size="sm"
                        aria-label="Reset zoom"
                        onClick={() => changeZoom(DEFAULT_ZOOM)}
                    >
                        {Math.round(ZOOMS[zoomIndex] * 100)}%
                    </Button>
                    <IconButton
                        label="Zoom in"
                        icon={<PlusIcon />}
                        size="sm"
                        disabled={zoomIndex === ZOOMS.length - 1}
                        onClick={() => changeZoom(zoomIndex + 1)}
                    />
                </div>
            </div>

            <div
                ref={setScrollEl}
                className="relative min-h-0 flex-1 overflow-auto bg-canvas dark:[&_.react-pdf__Page__canvas]:brightness-90"
            >
                <Document
                    file={url}
                    onLoadSuccess={handleLoad}
                    loading={<ViewerLoading />}
                    error={<LoadError url={url} fileName={file.name} />}
                    noData={<LoadError url={url} fileName={file.name} />}
                >
                    <div className="flex flex-col items-center" style={{ gap: GAP, padding: PADDING }}>
                        {pageWidth > 0 &&
                            pages.map((page) => (
                                <PdfPageSlot
                                    key={page}
                                    page={page}
                                    width={pageWidth}
                                    height={slotHeight}
                                    root={scrollEl}
                                    highlight={page === targetPage ? snippet : null}
                                    flash={page === flashPage}
                                    register={register}
                                />
                            ))}
                    </div>
                </Document>
            </div>
        </div>
    );
}