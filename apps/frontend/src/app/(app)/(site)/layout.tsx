import type { ReactNode } from 'react';
import { AppShell } from '@docgpt/frontend/components/layout/app.shell';

// TODO (with the data layer): check the user's plan here and redirect to /billing when there is none.
export default function SiteLayout({ children }: { children: ReactNode }) {
    return <AppShell>{children}</AppShell>;
}