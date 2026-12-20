import { FileTypeIcon } from '@docgpt/react/files/file.type.icons';
import type { ChatFile } from '@docgpt/react/helpers/chat/types';
import { getSuggestedPrompts } from '@docgpt/react/files/suggested.prompts';

/** A ready file with no questions yet. Clicking a suggestion sends it. */
export function EmptyState({
    file,
    onPick,
}: {
    file: ChatFile;
    onPick: (text: string) => void;
}) {
    const prompts = getSuggestedPrompts(file.ext);
    return (
        <div className="grid min-h-0 flex-1 place-items-center overflow-y-auto px-4 py-8">
            <div className="flex w-full max-w-[460px] flex-col items-center gap-6 text-center">
                <div className="flex flex-col items-center gap-3">
                    <FileTypeIcon ext={file.ext} size={32} />
                    <div className="flex flex-col gap-1">
                        <h2 className="text-xl font-medium tracking-tight text-fg">
                            Ask anything about this file
                        </h2>
                        <p className="max-w-[380px] truncate text-ui text-fg-3">{file.name}</p>
                    </div>
                </div>
                <ul className="flex w-full flex-col gap-2">
                    {prompts.map((prompt) => (
                        <li key={prompt}>
                            <button
                                type="button"
                                onClick={() => onPick(prompt)}
                                className="flex h-10 w-full items-center rounded-md border border-line bg-surface px-3 text-left text-ui text-fg-2 transition-colors hover:bg-hover hover:text-fg"
                            >
                                {prompt}
                            </button>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
}