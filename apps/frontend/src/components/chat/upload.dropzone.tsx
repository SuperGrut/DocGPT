'use client';

import { useId, useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import clsx from 'clsx';
import { ArrowUpIcon } from '@docgpt/react/form/icons';
import {
    ACCEPT,
    MAX_UPLOAD_MB,
    SUPPORTED_TEXT,
    validateUpload,
} from '@docgpt/react/helpers/files/upload.config';
import { toast } from '@docgpt/react/store/toast.store';

const hasFiles = (e: DragEvent) => Array.from(e.dataTransfer.types).includes('Files');

export function UploadDropzone({ onFile }: { onFile: (file: File) => void }) {
    const [dragging, setDragging] = useState(false);
    const [error, setError] = useState<string | null>(null);
    // dragenter and dragleave also fire for children, so count them to avoid flicker.
    const depth = useRef(0);
    const errorId = useId();

    const handleFiles = (files: File[]) => {
        if (files.length === 0) return;
        const valid = files.find((f) => validateUpload(f) === null);
        if (!valid) {
            setError(validateUpload(files[0]));
            return;
        }
        setError(null);
        if (files.length > 1) {
            toast.show(`One file per chat for now. Using “${valid.name}”.`);
        }
        onFile(valid);
    };

    const onChange = (e: ChangeEvent<HTMLInputElement>) => {
        handleFiles(Array.from(e.target.files ?? []));
        // Allows choosing the same file again later.
        e.target.value = '';
    };

    const onDragEnter = (e: DragEvent) => {
        if (!hasFiles(e)) return;
        e.preventDefault();
        depth.current += 1;
        setDragging(true);
    };
    const onDragOver = (e: DragEvent) => {
        if (!hasFiles(e)) return;
        e.preventDefault(); // Required, or the browser refuses the drop.
        e.dataTransfer.dropEffect = 'copy';
    };
    const onDragLeave = (e: DragEvent) => {
        if (!hasFiles(e)) return;
        depth.current = Math.max(0, depth.current - 1);
        if (depth.current === 0) setDragging(false);
    };
    const onDrop = (e: DragEvent) => {
        if (!hasFiles(e)) return;
        e.preventDefault();
        depth.current = 0;
        setDragging(false);
        handleFiles(Array.from(e.dataTransfer.files));
    };

    return (
        <div>
            {/* A real file input inside a label: keyboard, screen readers and the file dialog work natively. */}
            <label
                onDragEnter={onDragEnter}
                onDragOver={onDragOver}
                onDragLeave={onDragLeave}
                onDrop={onDrop}
                className={clsx(
                    'flex cursor-pointer flex-col items-center gap-4 rounded-lg border border-dashed px-6 py-12 text-center transition-colors',
                    'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--focus-ring)]',
                    dragging ? 'border-brand bg-brand/10' : 'border-line-strong bg-surface hover:bg-hover',
                )}
            >
                <input
                    type="file"
                    accept={ACCEPT}
                    onChange={onChange}
                    aria-describedby={error ? errorId : undefined}
                    className="sr-only"
                />
                <span
                    aria-hidden="true"
                    className="grid size-10 place-items-center rounded-full bg-active text-fg-2"
                >
                    <ArrowUpIcon size={18} />
                </span>
                <span className="flex flex-col gap-1">
                    <span className="text-chat font-medium text-fg">
                        {dragging ? 'Drop to upload' : 'Drop a file here, or click to browse'}
                    </span>
                    <span className="text-ui text-fg-3">
                        {SUPPORTED_TEXT}, up to {MAX_UPLOAD_MB} MB
                    </span>
                </span>
            </label>
            {error && (
                <p id={errorId} role="alert" className="mt-2 text-ui text-danger">
                    {error}
                </p>
            )}
        </div>
    );
}