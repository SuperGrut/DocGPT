'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import clsx from 'clsx';
import { Logo } from '@docgpt/frontend/components/layout/logo';
import { ChatList } from '@docgpt/frontend/components/layout/sidebar/chat.list';
import { ChatSearch } from '@docgpt/frontend/components/layout/sidebar/chat.search';
import { UserMenu } from '@docgpt/frontend/components/layout/sidebar/user.menu';
import { IconButton, LinkButton } from '@docgpt/react/form/button.1';
import { PlusIcon, SidebarIcon } from '@docgpt/react/form/icons';
import { Tooltip } from '@docgpt/react/form/tooltip';
import { useMediaQuery } from '@docgpt/react/hooks/use.media.query';
import { useUiStore } from '@docgpt/react/store/ui.store';

export function Sidebar() {
    const pathname = usePathname();
    const collapsed = useUiStore((s) => s.sidebarCollapsed);
    const mobileOpen = useUiStore((s) => s.mobileNavOpen);
    const toggleSidebar = useUiStore((s) => s.toggleSidebar);
    const closeMobileNav = useUiStore((s) => s.closeMobileNav);
    const isDesktop = useMediaQuery('(min-width: 900px)');

    // The drawer closes after navigating.
    useEffect(() => {
        closeMobileNav();
    }, [pathname, closeMobileNav]);

    // Escape closes the drawer.
    useEffect(() => {
        if (!mobileOpen) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') closeMobileNav();
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [mobileOpen, closeMobileNav]);

    // Hidden content must not be reachable by keyboard or screen readers.
    const hidden = isDesktop ? collapsed : !mobileOpen;

    return (
        <>
            {mobileOpen && !isDesktop && (
                <div
                    aria-hidden="true"
                    onClick={closeMobileNav}
                    className="fixed inset-0 z-30 bg-black/50 min-[900px]:hidden"
                />
            )}
            <aside
                aria-label="Sidebar"
                inert={hidden}
                className={clsx(
                    'flex h-full w-[var(--sidebar-width)] shrink-0 flex-col border-r border-line-subtle bg-panel',
                    // Below 900px the sidebar is a drawer that slides over the page.
                    'max-[899px]:fixed max-[899px]:inset-y-0 max-[899px]:left-0 max-[899px]:z-40 max-[899px]:transition-transform max-[899px]:duration-200 motion-reduce:transition-none',
                    mobileOpen ? 'max-[899px]:translate-x-0' : 'max-[899px]:-translate-x-full',
                    collapsed && 'min-[900px]:hidden',
                )}
            >
                <div className="flex items-center justify-between gap-2 px-4 pb-1 pt-3.5">
                    <Logo />
                    <Tooltip content="Close sidebar" side="bottom">
                        {(t) => (
                            <IconButton
                                {...t}
                                label="Close sidebar"
                                icon={<SidebarIcon />}
                                size="sm"
                                onClick={toggleSidebar}
                            />
                        )}
                    </Tooltip>
                </div>

                <div className="flex flex-col gap-2.5 px-3 pb-3 pt-2">
                    <LinkButton href="/chat" variant="secondary" iconLeft={<PlusIcon />} fullWidth>
                        New chat
                    </LinkButton>
                    <ChatSearch />
                </div>

                <div className="min-h-0 flex-1 overflow-y-auto pt-1">
                    <ChatList />
                </div>

                <div className="border-t border-line-subtle p-2">
                    <UserMenu />
                </div>
            </aside>
        </>
    );
}