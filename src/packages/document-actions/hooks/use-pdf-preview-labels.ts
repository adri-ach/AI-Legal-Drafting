import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import type { PdfPreviewLabels } from '@business-control-ui/ui';

/** Feeds the shared (i18n-free) viewer in `packages/ui` this app's translated chrome. */
export function usePdfPreviewLabels(): PdfPreviewLabels {
  const { t } = useTranslation();
  return useMemo(
    () => ({
      loading: t('documentRepository.preview.loading'),
      errorLoading: t('documentRepository.preview.errorLoading'),
      pageLabel: t('documentRepository.preview.pageLabel'),
      pageInputHint: t('documentRepository.preview.pageInputHint'),
      previousPage: t('documentRepository.preview.previousPage'),
      nextPage: t('documentRepository.preview.nextPage'),
      zoomIn: t('documentRepository.preview.zoomIn'),
      zoomOut: t('documentRepository.preview.zoomOut'),
      resetZoom: t('documentRepository.preview.resetZoom'),
      download: t('documentRepository.preview.download'),
      print: t('documentRepository.preview.print'),
    }),
    [t],
  );
}
