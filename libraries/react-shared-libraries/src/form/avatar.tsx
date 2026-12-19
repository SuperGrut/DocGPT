'use client';

import { useState } from 'react';
import clsx from 'clsx';

export type AvatarSize = 'sm' | 'md' | 'lg';

const sizes: Record<AvatarSize, string> = {
    sm: 'size-5 text-micro',
    md: 'size-7 text-small',
    lg: 'size-9 text-ui',
};

function initials(name: string) {
    const letters = name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? '')
        .join('');
    return letters || '?';
}

export interface AvatarProps {
    /** Used for the initials fallback and as the accessible name. */
    name: string;
    src?: string | null;
    size?: AvatarSize;
    className?: string;
}

/** Shows the photo when it loads, and falls back to initials if it is missing or broken. */
export function Avatar({ name, src, size = 'md', className }: AvatarProps) {
    const [failedSrc, setFailedSrc] = useState<string | null>(null);
    const showImage = !!src && src !== failedSrc;

    return (
        <span
            role="img"
            aria-label={name}
            className={clsx(
                'inline-flex shrink-0 select-none items-center justify-center overflow-hidden rounded-full bg-brand/30 font-medium text-fg',
                sizes[size],
                className,
            )}
        >
            {showImage ? (
                // Plain <img>: profile photos come from other hosts (e.g. Google), so next/image would need config.
                // eslint-disable-next-line @next/next/no-img-element
                <img
                    src={src}
                    alt=""
                    referrerPolicy="no-referrer"
                    onError={() => setFailedSrc(src)}
                    className="size-full object-cover"
                />
            ) : (
                <span aria-hidden="true">{initials(name)}</span>
            )}
        </span>
    );
}