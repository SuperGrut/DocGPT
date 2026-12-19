import { AlertIcon } from '@docgpt/react/form/icons';
import { ProgressRing } from '@docgpt/react/form/progress';
import { FileTypeIcon } from '@docgpt/react/files/file.type.icons';
import type { FileView } from '@docgpt/react/helpers/files/file.status';

/** One line describing the status, e.g. "Indexing · 72%". Null when there is nothing to say. */
export function fileViewText(view: FileView): string | null {
    if (view.phase === 'ready') return null;
    if (view.phase === 'failed') return view.failure?.title ?? 'Failed';
    const parts = [view.label];
    if (view.percent !== undefined) parts.push(`${view.percent}%`);
    if (view.stalled) parts.push('Taking longer than usual');
    return parts.join(' · ');
}

/** The file-type badge when the file is ready, a progress ring while it is processing, an alert if it failed. */
export function FileStatusIcon({ ext, view }: { ext: string; view: FileView }) {
    if (view.phase === 'uploading' || view.phase === 'processing') {
        const label = [view.label, view.detail].filter(Boolean).join(', ');
        return (
            <span className="inline-flex size-5 shrink-0 items-center justify-center">
                <ProgressRing value={view.percent} label={label} size={16} />
            </span>
        );
    }
    if (view.phase === 'failed') {
        return (
            <span
                role="img"
                aria-label="Failed"
                className="inline-flex size-5 shrink-0 items-center justify-center text-danger"
            >
                <AlertIcon />
            </span>
        );
    }
    return <FileTypeIcon ext={ext} />;
}