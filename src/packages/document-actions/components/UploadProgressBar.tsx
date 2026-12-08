import { useTranslation } from 'react-i18next';

/** The upload bar and percentage, shared by every place that shows a file uploading. */
export function UploadProgressBar({ progress }: { progress: number }) {
  const { t } = useTranslation();

  return (
    <div className="mt-3 flex items-center gap-3">
      <div
        role="progressbar"
        aria-label={t('documentRepository.uploadDialog.statusUploading')}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress}
        className="rounded-infinite bg-neutral-150 h-1.5 flex-1 overflow-hidden"
      >
        <div
          className="from-progress-250 to-progress-500 rounded-infinite h-full bg-gradient-to-r transition-[width] duration-200 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>
      <span className="w-9 shrink-0 text-right text-xs tabular-nums text-neutral-600">
        {progress}%
      </span>
    </div>
  );
}
