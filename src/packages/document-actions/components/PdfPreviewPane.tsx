import { type ComponentProps } from 'react';
import { PdfPreviewPane as SharedPdfPreviewPane } from '@business-control-ui/ui';
import { usePdfPreviewLabels } from '../hooks/use-pdf-preview-labels';

/** `Omit` collapses a union; this keeps the pane's paged/stacked prop pairing intact. */
type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;

type PdfPreviewPaneProps = DistributiveOmit<ComponentProps<typeof SharedPdfPreviewPane>, 'labels'>;

/** The shared viewer with this app's translated chrome injected. */
export function PdfPreviewPane(props: PdfPreviewPaneProps) {
  const labels = usePdfPreviewLabels();
  return (
    <SharedPdfPreviewPane
      {...(props as ComponentProps<typeof SharedPdfPreviewPane>)}
      labels={labels}
    />
  );
}
