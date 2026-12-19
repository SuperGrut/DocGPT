import Link from 'next/link';

export function Logo({ href = '/chat' }: { href?: string }) {
    return (
        <Link
            href={href}
            className="inline-flex items-center gap-2.5 rounded-sm text-[15px] font-semibold text-fg"
        >
            <span
                aria-hidden="true"
                className="grid size-6 place-items-center rounded-md bg-brand text-brand-fg"
            >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
                    <path d="M14 3v5h5" />
                </svg>
            </span>
            DocGPT
        </Link>
    );
}