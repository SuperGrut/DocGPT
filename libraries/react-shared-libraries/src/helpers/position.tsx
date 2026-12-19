export type Side = 'top' | 'bottom' | 'left' | 'right';
export type Align = 'start' | 'center' | 'end';

interface Box {
    top: number;
    right: number;
    bottom: number;
    left: number;
    width: number;
    height: number;
}

export interface PositionInput {
    anchor: Box;
    floating: { width: number; height: number };
    viewport: { width: number; height: number };
    side?: Side;
    align?: Align;
    /** Gap between the anchor and the floating box, in px. */
    offset?: number;
    /** Minimum distance kept from the viewport edges, in px. */
    padding?: number;
}

export interface PositionResult {
    x: number;
    y: number;
    /** The side actually used. Differs from the requested one when it was flipped. */
    side: Side;
}

const OPPOSITE: Record<Side, Side> = {
    top: 'bottom',
    bottom: 'top',
    left: 'right',
    right: 'left',
};

const clamp = (value: number, min: number, max: number) =>
    Math.max(min, Math.min(value, Math.max(min, max)));

/**
 * Pure function: where should a floating box go next to an anchor?
 * Flips to the opposite side when the requested side doesn't fit, then
 * shifts the box so it stays inside the viewport.
 */
export function computePosition({
    anchor,
    floating,
    viewport,
    side = 'bottom',
    align = 'start',
    offset = 6,
    padding = 8,
}: PositionInput): PositionResult {
    const place = (s: Side) => {
        let x: number;
        let y: number;
        if (s === 'top' || s === 'bottom') {
            y = s === 'bottom' ? anchor.bottom + offset : anchor.top - floating.height - offset;
            x =
                align === 'start'
                    ? anchor.left
                    : align === 'end'
                        ? anchor.right - floating.width
                        : anchor.left + anchor.width / 2 - floating.width / 2;
        } else {
            x = s === 'right' ? anchor.right + offset : anchor.left - floating.width - offset;
            y =
                align === 'start'
                    ? anchor.top
                    : align === 'end'
                        ? anchor.bottom - floating.height
                        : anchor.top + anchor.height / 2 - floating.height / 2;
        }
        return { x, y };
    };

    // How far the box would stick out past the viewport edge on the main axis. 0 or less means it fits.
    const overflow = (s: Side, p: { x: number; y: number }) => {
        switch (s) {
            case 'bottom':
                return p.y + floating.height - (viewport.height - padding);
            case 'top':
                return padding - p.y;
            case 'right':
                return p.x + floating.width - (viewport.width - padding);
            case 'left':
                return padding - p.x;
        }
    };

    let used = side;
    let pos = place(side);
    if (overflow(side, pos) > 0) {
        const opposite = OPPOSITE[side];
        const flipped = place(opposite);
        if (overflow(opposite, flipped) < overflow(side, pos)) {
            used = opposite;
            pos = flipped;
        }
    }

    return {
        x: clamp(pos.x, padding, viewport.width - floating.width - padding),
        y: clamp(pos.y, padding, viewport.height - floating.height - padding),
        side: used,
    };
}