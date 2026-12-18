import clsx from 'clsx';

export type ProgressTone = 'brand' | 'success' | 'danger';

const fills: Record<ProgressTone, string> = {
    brand: 'bg-brand',
    success: 'bg-success',
    danger: 'bg-danger',
};

const strokes: Record<ProgressTone, string> = {
    brand: 'text-brand',
    success: 'text-success',
    danger: 'text-danger',
};

export interface ProgressProps {
    /** 0 to 100. Leave undefined when the amount is unknown (shows a pulsing bar). */
    value?: number;
    /** Required: what is progressing, e.g. "Indexing report.pdf". */
    label: string;
    size?: 'sm' | 'md';
    tone?: ProgressTone;
    className?: string;
}

export function Progress({ value, label, size = 'sm', tone = 'brand', className }: ProgressProps) {
    const determinate = typeof value === 'number';
    const pct = determinate ? Math.min(100, Math.max(0, value)) : 0;

    return (
        <div
            role="progressbar"
            aria-label={label}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={determinate ? Math.round(pct) : undefined}
            className={clsx(
                'w-full overflow-hidden rounded-full bg-active',
                size === 'sm' ? 'h-1' : 'h-1.5',
                className,
            )}
        >
            <div
                className={clsx(
                    'h-full rounded-full transition-[width] duration-200',
                    fills[tone],
                    !determinate && 'w-2/5 animate-pulse motion-reduce:animate-none',
                )}
                style={determinate ? { width: `${pct}%` } : undefined}
            />
        </div>
    );
}

const RING_RADIUS = 9;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export interface ProgressRingProps {
    value?: number;
    label: string;
    size?: number;
    tone?: ProgressTone;
    className?: string;
}

/** Small circular indicator, used in place of a file icon while a file is processing. */
export function ProgressRing({
    value,
    label,
    size = 16,
    tone = 'brand',
    className,
}: ProgressRingProps) {
    const determinate = typeof value === 'number';
    const pct = determinate ? Math.min(100, Math.max(0, value)) : 28;
    const dash = (RING_CIRCUMFERENCE * pct) / 100;

    return (
        <svg
            role="img"
            aria-label={label}
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            className={clsx(
                'shrink-0',
                strokes[tone],
                !determinate && 'animate-spin motion-reduce:animate-[spin_2s_linear_infinite]',
                className,
            )}
        >
            <circle cx="12" cy="12" r={RING_RADIUS} stroke="currentColor" strokeWidth="3" opacity="0.2" />
            <circle
                cx="12"
                cy="12"
                r={RING_RADIUS}
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                strokeDasharray={`${dash} ${RING_CIRCUMFERENCE}`}
                transform="rotate(-90 12 12)"
                className="transition-[stroke-dasharray] duration-200"
            />
        </svg>
    );
}