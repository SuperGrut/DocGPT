import clsx from 'clsx';

/** Placeholder block. Give it the size of the thing it stands in for via className. */
export function Skeleton({ className }: { className?: string }) {
    return (
        <div
            aria-hidden="true"
            className={clsx('animate-pulse rounded-sm bg-active motion-reduce:animate-none', className)}
        />
    );
}