import type { ReactNode } from 'react';
import { buttonStyles } from '@docgpt/react/form/button.1';
import { Spinner } from '@docgpt/react/form/spinner';
import type { ChatFile } from '@docgpt/react/helpers/chat/types';

export function ViewerLoading({ label = 'Loading preview…' }: { label?: string }) {
    return (
        <div role="status" className="grid h-full place-items-center">
            <div className="flex items-center gap-2 text-ui text-fg-3">
                <Spinner />
                {label}
            </div>
        </div>
    );
}

export function ViewerMessage({
    title,
    children,
    action,
}: {
    title: string;
    children?: ReactNode;
    action?: ReactNode;
}) {
    return (
        <div className="grid h-full place-items-center px-6">
            <div className="flex max-w-[320px] flex-col items-center gap-3 text-center">
                <h2 className="text-chat font-medium text-fg">{title}</h2>
                {children && <p className="text-ui text-fg-3">{children}</p>}
                {action}
            </div>
        </div>
    );
}

export function DownloadLink({ url, fileName }: { url: string; fileName: string }) {
    return (
        <a href={url} download={fileName} className={buttonStyles({ variant: 'secondary' })}>
            Download file
        </a>
    );
}

/** For file types without a viewer yet. Questions still work. */
export function UnsupportedViewer({ file, url }: { file: ChatFile; url: string | null }) {
    return (
        <ViewerMessage
            title="No preview for this file type yet"
            action={url ? <DownloadLink url={url} fileName={file.name} /> : undefined}
        >
            You can still ask questions about it.
        </ViewerMessage>
    );
}