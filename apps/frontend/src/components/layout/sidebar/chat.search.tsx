'use client';

import { useEffect, useRef } from 'react';
import { SearchIcon } from '@docgpt/react/form/icons';
import { Input } from '@docgpt/react/form/input.1';
import { useSidebarStore } from '@docgpt/react/store/sidebar.store';
import { useUiStore } from '@docgpt/react/store/ui.store';

export function ChatSearch() {
    const search = useSidebarStore((s) => s.search);
    const setSearch = useSidebarStore((s) => s.setSearch);
    const openSidebar = useUiStore((s) => s.openSidebar);
    const inputRef = useRef<HTMLInputElement>(null);

    // Ctrl+K (Cmd+K on Mac) opens the sidebar if needed and focuses the search.
    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                openSidebar();
                requestAnimationFrame(() => inputRef.current?.focus());
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [openSidebar]);

    return (
        <Input
            ref={inputRef}
            type="search"
            label="Search chats"
            hideLabel
            placeholder="Search chats"
            iconLeft={<SearchIcon />}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => {
                if (e.key === 'Escape') setSearch('');
            }}
        />
    );
}