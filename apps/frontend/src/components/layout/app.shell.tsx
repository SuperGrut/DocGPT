'use client';

import { useEffect, type ReactNode } from 'react';
import { Sidebar } from '@docgpt/frontend/components/layout/sidebar/sidebar';
import { Toaster } from '@docgpt/react/form/toaster';
import { useUiStore } from '@docgpt/react/store/ui.store';

export function AppShell({ children }: { children: ReactNode }) {
    // Load the remembered sidebar state after the first render, so it matches the server HTML.
    useEffect(() => {
        void useUiStore.persist.rehydrate();
    }, []);

    return (
        <div className="flex h-dvh overflow-hidden bg-canvas text-fg">
            <a
                href="#main"
                className="sr-only z-50 rounded-sm bg-elevated px-3 py-2 text-ui text-fg focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
            >
                Skip to content
            </a>
            <Sidebar />
            <main id="main" className="flex min-w-0 flex-1 flex-col">
                {children}
            </main>
            <Toaster />
        </div>
    );
}