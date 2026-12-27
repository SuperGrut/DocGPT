'use client';

import { FileProgressSteps } from '@docgpt/frontend/components/files/files.progress.steps';
import { Button } from '@docgpt/react/form/button';
import { AlertIcon, RetryIcon } from '@docgpt/react/form/icons';
import type { FileView } from '@docgpt/react/helpers/files/file.status';
import { toast } from '@docgpt/react/store/toast.store';

/** Shown when processing or the upload failed. */
export function FailureCard({
    view,
    fileName,
    onRetry,
}: {
    view: FileView;
    fileName: string;
    /** Retry for a failed upload. Without it, the button is a placeholder for the backend retry. */
    onRetry?: () => void;
}) {
    const failure = view.failure;
    return (
        <div className="grid min-h-0 flex-1 place-items-center overflow-y-auto px-4 py-8">
            <div className="flex w-full max-w-[460px] flex-col gap-5 rounded-lg border border-line bg-surface p-6">
                <div className="flex items-start gap-3">
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-danger/15 text-danger">
                        <AlertIcon size={18} />
                    </span>
                    <div className="flex min-w-0 flex-col gap-1">
                        <h2 className="text-chat font-medium text-fg">
                            {failure?.title ?? 'Something went wrong'}
                        </h2>
                        {failure?.hint && <p className="text-ui text-fg-3">{failure.hint}</p>}
                        <p className="truncate text-small text-fg-3">{fileName}</p>
                    </div>
                </div>

                <FileProgressSteps view={view} />

                {failure?.retryable && (
                    <div>
                        {/* PLACEHOLDER for server-side failures: call your retry endpoint here. */}
                        <Button
                            variant="secondary"
                            iconLeft={<RetryIcon />}
                            onClick={onRetry ?? (() => toast.show("Retrying isn't connected yet."))}
                        >
                            Try again
                        </Button>
                    </div>
                )}
            </div>
        </div>
    );
}