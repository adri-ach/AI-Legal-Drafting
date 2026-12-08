import { useTranslation } from 'react-i18next';
import { PreviewUnavailable as SharedPreviewUnavailable } from '@business-control-ui/ui';
import NoPreviewIllustration from '../assets/no-preview-link.svg';

interface PreviewUnavailableProps {
  /** When set, render a download button pointing at this object/blob URL. */
  downloadUrl?: string | null;
  /**
   * On-demand download handler. Used when the file was never prefetched (e.g. a
   * non-previewable type whose blob we deliberately skip downloading). Ignored
   * when `downloadUrl` is set.
   */
  onDownload?: () => void;
  /** Suggested file name for the download. */
  fileName?: string;
  tone?: 'light' | 'dark';
}

/** The shared fallback with this app's translated copy and illustration injected. */
export function PreviewUnavailable(props: PreviewUnavailableProps) {
  const { t } = useTranslation();
  const message = t('documentRepository.preview.noPreviewAvailable');

  return (
    <SharedPreviewUnavailable
      {...props}
      labels={{
        noPreviewAvailable: message,
        downloadInstead: t('documentRepository.preview.downloadInstead'),
      }}
      illustration={<img src={NoPreviewIllustration} alt={message} className="h-[72px] w-[72px]" />}
    />
  );
}
