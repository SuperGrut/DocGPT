import type { ReactNode } from 'react';
import { AuthSplitLayout } from '@docgpt/frontend/components/auth/split.layout';

// Shared shell for every route under /auth (register, login, forgot, activate...).
// A layout must render `children`, otherwise the nested pages never appear.
export default function AuthLayout({ children }: { children: ReactNode }) {
    return <AuthSplitLayout>{children}</AuthSplitLayout>;
}