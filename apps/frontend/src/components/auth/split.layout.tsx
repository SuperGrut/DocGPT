import type { ReactNode } from 'react';
import Link from 'next/link';
import { ShowcasePanel } from '@docgpt/frontend/components/auth/showcase.panel';

/**
 * Split-screen shell for auth pages (register now, login later).
 * Desktop: two equal columns, exactly one viewport tall, no page scroll.
 * Below 900px: the showcase is hidden and the form takes the full width.
 */
export function AuthSplitLayout({ children }: { children: ReactNode }) {
    return (
        <div className="min-h-dvh bg-canvas min-[900px]:grid min-[900px]:h-dvh min-[900px]:grid-cols-2 min-[900px]:overflow-hidden">
            <main className="flex min-[900px]:overflow-y-auto">
                {/* m-auto centers the form both ways, and still lets short screens scroll */}
                <div className="m-auto w-full max-w-[380px] px-6 py-10">
                    <Link
                        href="/"
                        className="mb-10 inline-flex items-center gap-2.5 rounded-sm text-[17px] font-semibold text-fg"
                    >
                        <span
                            aria-hidden="true"
                            className="grid size-7 place-items-center rounded-md bg-brand text-brand-fg"
                        >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
                                <path d="M14 3v5h5" />
                            </svg>
                        </span>
                        DocGPT
                    </Link>
                    {children}
                </div>
            </main>
            <ShowcasePanel />
        </div>
    );
}