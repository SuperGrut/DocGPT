'use client';

import { useRouter } from 'next/navigation';
import { useTheme } from 'next-themes';
import { Avatar } from '@docgpt/react/form/avatar';
import { Menu, type MenuItem } from '@docgpt/react/form/menu';
import { useCurrentUser } from '@docgpt/react/hooks/use.current.use';

export function UserMenu() {
    const { user } = useCurrentUser();
    const router = useRouter();
    const { resolvedTheme, setTheme } = useTheme();
    const isDark = resolvedTheme !== 'light';

    const handleLogout = () => {
        // TODO: call your logout endpoint first so the session cookie is cleared, then redirect.
        router.push('/auth/login');
    };

    const items: MenuItem[] = [
        { type: 'label', id: 'email', label: user.email },
        // TODO: /settings does not exist yet.
        { id: 'settings', label: 'Settings', onSelect: () => router.push('/settings') },
        { id: 'plan', label: 'Manage plan', onSelect: () => router.push('/billing') },
        {
            id: 'theme',
            label: isDark ? 'Switch to light theme' : 'Switch to dark theme',
            onSelect: () => setTheme(isDark ? 'light' : 'dark'),
        },
        { type: 'separator', id: 'separator-logout' },
        { id: 'logout', label: 'Log out', onSelect: handleLogout },
    ];

    return (
        <Menu
            label="Account menu"
            side="top"
            align="start"
            items={items}
            trigger={(m) => (
                <button
                    type="button"
                    {...m}
                    className="flex w-full items-center gap-2.5 rounded-sm p-2 text-left transition-colors hover:bg-hover aria-expanded:bg-hover"
                >
                    <Avatar name={user.name} src={user.avatarUrl} />
                    <span className="flex min-w-0 flex-1 flex-col leading-tight">
                        <span className="truncate text-ui font-medium text-fg">{user.name}</span>
                        <span className="text-small text-fg-3">{user.plan.name} plan</span>
                    </span>
                </button>
            )}
        />
    );
}