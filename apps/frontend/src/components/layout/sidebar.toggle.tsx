'use client';

import { IconButton } from '@docgpt/react/form/button.1';
import { SidebarIcon } from '@docgpt/react/form/icons';
import { Tooltip } from '@docgpt/react/form/tooltip';
import { useMediaQuery } from '@docgpt/react/hooks/use.media.query';
import { useUiStore } from '@docgpt/react/store/ui.store';

/** Put this in a page header. It only shows while the sidebar is hidden, and reopens it. */
export function SidebarToggle() {
    const collapsed = useUiStore((s) => s.sidebarCollapsed);
    const mobileOpen = useUiStore((s) => s.mobileNavOpen);
    const toggleSidebar = useUiStore((s) => s.toggleSidebar);
    const isDesktop = useMediaQuery('(min-width: 900px)');

    const visible = isDesktop ? !collapsed : mobileOpen;
    if (visible) return null;

    return (
        <Tooltip content="Open sidebar" side="bottom">
            {(t) => (
                <IconButton
                    {...t}
                    label="Open sidebar"
                    icon={<SidebarIcon />}
                    size="sm"
                    onClick={toggleSidebar}
                />
            )}
        </Tooltip>
    );
}