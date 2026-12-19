import { SidebarToggle } from '@docgpt/frontend/components/layout/sidebar.toggle';

export default function NewChatPage() {
    return (
        <>
            <header className="flex h-12 shrink-0 items-center gap-2 border-b border-line-subtle px-3">
                <SidebarToggle />
                <h1 className="text-ui font-medium text-fg">New chat</h1>
            </header>
            <div className="grid flex-1 place-items-center text-ui text-fg-3">Upload a file to start</div>
        </>
    );
}