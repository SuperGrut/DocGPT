'use client';

import { IconButton } from '@docgpt/react/form/button.1';
import { PanelRightIcon } from '@docgpt/react/form/icons';
import { Tooltip } from '@docgpt/react/form/tooltip';
import { useMediaQuery } from '@docgpt/react/hooks/use.media.query';
import { PREVIEW_WIDE_QUERY, usePreviewStore } from '@docgpt/react/store/preview.store';

/** Put this in a page header. It only shows while the preview is hidden, and reopens it. */
export function PreviewToggle() {
    const isWide = useMediaQuery(PREVIEW_WIDE_QUERY);
    const collapsed = usePreviewStore((s) => s.collapsed);
    const overlayOpen = usePreviewStore((s) => s.overlayOpen);
    const show = usePreviewStore((s) => s.show);

    const visible = isWide ? !collapsed : overlayOpen;
    if (visible) return null;

    return (
        <Tooltip content="Show file" side="bottom">
            {(t) => (
                <IconButton {...t} label="Show file" icon={<PanelRightIcon />} size="sm" onClick={show} />
            )}
        </Tooltip>
    );
}