import clsx from 'clsx';
import { getFileKind, type FileTone } from '@docgpt/react/helpers/files/file.kind';

const tones: Record<FileTone, string> = {
    danger: 'bg-danger/20',
    brand: 'bg-brand/25',
    success: 'bg-success/20',
    warning: 'bg-warning/25',
    neutral: 'bg-active',
};

/** Small colored badge with the file type, e.g. PDF. Text stays high-contrast; the tint carries the color. */
export function FileTypeIcon({
    ext,
    size = 20,
    className,
}: {
    ext: string;
    size?: number;
    className?: string;
}) {
    const kind = getFileKind(ext);
    return (
        <span
            role="img"
            aria-label={`${kind.label} file`}
            style={{ width: size, height: size }}
            className={clsx(
                'inline-flex shrink-0 items-center justify-center rounded-xs text-[9px] font-semibold leading-none text-fg',
                tones[kind.tone],
                className,
            )}
        >
            {kind.label}
        </span>
    );
}