import type { Ref, RefCallback } from 'react';

/** Lets one element carry several refs, e.g. when a Tooltip and a Menu share the same button. */
export function mergeRefs<T>(...refs: Array<Ref<T> | undefined>): RefCallback<T> {
    return (value) => {
        for (const ref of refs) {
            if (typeof ref === 'function') {
                ref(value);
            } else if (ref) {
                (ref as { current: T | null }).current = value;
            }
        }
    };
}