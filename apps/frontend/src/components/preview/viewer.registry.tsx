'use client';

import type { ComponentType } from 'react';
import dynamic from 'next/dynamic';
import { ViewerLoading } from '@docgpt/frontend/components/preview/viewer.states';
import type { PreviewKind } from '@docgpt/react/helpers/files/preview.kind';
import type { ViewerProps } from '@docgpt/react/helpers/files/viewer.types';

// Each viewer is loaded only when a file of its kind is opened, so the PDF code never
// reaches someone who only works with text files.
const PdfViewer = dynamic<ViewerProps>(
  () =>
    import('@docgpt/frontend/components/preview/viewers/pdf.viewer').then((m) => m.PdfViewer),
  { ssr: false, loading: () => <ViewerLoading /> },
);

const TextViewer = dynamic<ViewerProps>(
  () =>
    import('@docgpt/frontend/components/preview/viewers/text.viewer').then((m) => m.TextViewer),
  { ssr: false, loading: () => <ViewerLoading /> },
);

/**
 * To support a new kind: write its viewer, add one line here, and map the file extensions in
 * preview.kind.ts. A kind without an entry shows the "no preview yet" message.
 */
export const VIEWERS: Partial<Record<PreviewKind, ComponentType<ViewerProps>>> = {
  pdf: PdfViewer,
  text: TextViewer,
};