import { FileProgressSteps } from '@docgpt/frontend/components/files/files.progress.steps';
import { Alert } from '@docgpt/react/form/alert';
import { Button } from '@docgpt/react/form/button';
import { Progress } from '@docgpt/react/form/progress';
import type { FileView } from '@docgpt/react/helpers/files/file.status';

/** Shown while the file is uploading or being processed. */
export function ProcessingCard({
    view,
    fileName,
    onCancel,
}: {
    view: FileView;
    fileName: string;
    /** Only passed while uploading. Stops the upload and removes the chat. */
    onCancel?: () => void;
}) {
    return (
        <div className="grid min-h-0 flex-1 place-items-center overflow-y-auto px-4 py-8">
            <div className="flex w-full max-w-[460px] flex-col gap-5 rounded-lg border border-line bg-surface p-6">
                <div className="flex flex-col gap-1">
                    <h2 className="text-chat font-medium text-fg">
                        {view.phase === 'uploading' ? 'Uploading your file' : 'Getting your file ready'}
                    </h2>
                    <p className="truncate text-ui text-fg-3">{fileName}</p>
                </div>

                <FileProgressSteps view={view} />

                <div className="flex flex-col gap-2">
                    <Progress value={view.percent} label={`${view.label} progress`} size="md" />
                    <div className="flex justify-between gap-3 text-small text-fg-3">
                        <span>
                            {view.label}
                            {view.detail ? ` · ${view.detail}` : ''}
                        </span>
                        {view.percent !== undefined && <span>{view.percent}%</span>}
                    </div>
                </div>

                {view.stalled && (
                    <Alert variant="warning" title="Taking longer than usual">
                        Large files can take a while. You can leave this page and we&apos;ll keep working.
                    </Alert>
                )}

                <p className="text-small text-fg-3">
                    You can type your first question below and send it once the file is ready.
                </p>

                {onCancel && (
                    <div>
                        <Button variant="secondary" size="sm" onClick={onCancel}>
                            Cancel upload
                        </Button>
                    </div>
                )}
            </div>
        </div>
    );
}