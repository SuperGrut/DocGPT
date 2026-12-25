'use client';

import { RecentFiles } from '@docgpt/frontend/components/chat/recent.files';
import { UploadDropzone } from '@docgpt/frontend/components/chat/upload.dropzone';
import { SidebarToggle } from '@docgpt/frontend/components/layout/sidebar.toggle';
import { useNewChat } from '@docgpt/react/hooks/use.new.chat';
import { useRecentFiles } from '@docgpt/react/hooks/use.recent.files';

export function NewChat() {
    const { startWithUpload, startWithExisting } = useNewChat();
    const { files } = useRecentFiles();

    return (
        <>
            <header className="flex h-12 shrink-0 items-center gap-2 border-b border-line-subtle px-3">
                <SidebarToggle />
                <h1 className="text-ui font-medium text-fg">New chat</h1>
            </header>
            <div className="min-h-0 flex-1 overflow-y-auto">
                <div className="mx-auto flex w-full max-w-[640px] flex-col gap-8 px-6 py-12">
                    <div className="flex flex-col gap-2 text-center">
                        <h2 className="text-2xl font-medium tracking-tight text-fg">Upload a file to start</h2>
                        <p className="text-ui text-fg-3">
                            Ask questions about it and get answers with sources.
                        </p>
                    </div>
                    <UploadDropzone onFile={startWithUpload} />
                    <RecentFiles files={files} onPick={startWithExisting} />
                </div>
            </div>
        </>
    );
}