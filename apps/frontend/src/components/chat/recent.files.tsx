'use client';

import { useMemo } from 'react';
import { FileStatusIcon, fileViewText } from '@docgpt/react/files/file.status.icon';
import type { ChatFile } from '@docgpt/react/helpers/chat/types';
import { deriveFileView } from '@docgpt/react/helpers/files/file.status';
import { useUploadStore } from '@docgpt/react/store/upload.store';

function RecentFileRow({ file, onPick }: { file: ChatFile; onPick: (fileId: string) => void }) {
    const upload = useUploadStore((s) => s.uploads[file.id]);
    const view = useMemo(
        () => deriveFileView({ server: file.status, upload }),
        [file.status, upload],
    );
    const statusText = fileViewText(view);

    return (
        <li>
            <button
                type="button"
                // A file that failed can't be chatted with. The status text says why.
                disabled={view.phase === 'failed'}
                onClick={() => onPick(file.id)}
                className="flex h-11 w-full items-center gap-3 rounded-md border border-line bg-surface px-3 text-left transition-colors hover:bg-hover disabled:cursor-not-allowed disabled:opacity-60"
            >
                <FileStatusIcon ext={file.ext} view={view} />
                <span className="min-w-0 flex-1 truncate text-ui text-fg">{file.name}</span>
                {statusText && <span className="shrink-0 text-small text-fg-3">{statusText}</span>}
            </button>
        </li>
    );
}

export function RecentFiles({
    files,
    onPick,
}: {
    files: ChatFile[];
    onPick: (fileId: string) => void;
}) {
    if (files.length === 0) return null;
    return (
        <section aria-labelledby="recent-files-heading" className="flex flex-col gap-3">
            <h3 id="recent-files-heading" className="text-ui font-medium text-fg-2">
                Or use a file you&apos;ve already uploaded
            </h3>
            <ul className="flex flex-col gap-2">
                {files.map((file) => (
                    <RecentFileRow key={file.id} file={file} onPick={onPick} />
                ))}
            </ul>
        </section>
    );
}