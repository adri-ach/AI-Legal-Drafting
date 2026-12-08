import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { UploadFileItem } from '../hooks/use-document-upload';
import { formatFileSize } from '../lib/format';
import { CheckCircleIcon, CloseIcon, UploadFileIcon } from './icons';
import { UploadProgressBar } from './UploadProgressBar';

interface UploadFileRowProps {
  /** `size` is left out for a file that is only referenced, when its size is unknown. */
  item: Pick<UploadFileItem, 'status' | 'error' | 'progress'> & {
    file: { name: string; size?: number };
  };
  /** Shown after the size, e.g. where the file came from. */
  detail?: string;
  /** Replaces the file icon, e.g. for a folder. */
  icon?: ReactNode;
  /** Leave out where files cannot be removed: the row then has no remove button. */
  onRemove?: () => void;
  /** Extra content at the end of the row, e.g. a retry button. */
  action?: ReactNode;
  /** No box around the row, for a list that already sits inside a panel. */
  plain?: boolean;
}

/** One file in an upload list: size, progress bar while it uploads, then a check or its error. */
export function UploadFileRow({
  item,
  detail,
  icon,
  onRemove,
  action,
  plain = false,
}: UploadFileRowProps) {
  const { t } = useTranslation();
  const { status, file, error } = item;
  const progress = item.progress ?? 0;
  const tile =
    status === 'success'
      ? 'bg-success-50 text-success-600'
      : status === 'failed'
        ? 'bg-error-50 text-error-600'
        : 'bg-neutral-100 text-neutral-600';

  return (
    <li
      className={`animate-upload-rise ${
        plain ? 'px-2 py-1' : 'border-border-subtle bg-neutral-0 rounded-lg border px-4 py-3'
      }`}
    >
      <div className="flex items-center gap-3">
        <div className={`flex size-10 shrink-0 items-center justify-center rounded-sm ${tile}`}>
          {icon ?? <UploadFileIcon className="size-5" aria-hidden />}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-neutral-900">{file.name}</p>
          <p className="mt-0.5 flex items-center gap-2 text-xs text-neutral-500">
            {file.size !== undefined && <span>{formatFileSize(file.size)}</span>}
            {detail && (
              <>
                {file.size !== undefined && (
                  <span className="rounded-infinite size-1 bg-neutral-300" aria-hidden />
                )}
                <span>{detail}</span>
              </>
            )}
            {status === 'uploading' && (
              <>
                <span className="rounded-infinite size-1 bg-neutral-300" aria-hidden />
                <span>{t('documentRepository.uploadDialog.statusUploading')}</span>
              </>
            )}
          </p>
          {error && <p className="text-error-600 mt-0.5 text-xs">{error}</p>}
        </div>
        {status === 'success' && (
          <span className="text-success-600 animate-upload-pop shrink-0">
            <CheckCircleIcon
              className="size-6"
              aria-label={t('documentRepository.uploadDialog.statusUploaded')}
              role="img"
            />
          </span>
        )}
        {action}
        {onRemove && status !== 'uploading' && (
          <button
            type="button"
            onClick={onRemove}
            className="bg-error-50 text-error-600 hover:bg-error-100 focus-visible:ring-error-600 rounded-infinite flex size-8 shrink-0 cursor-pointer items-center justify-center outline-none transition-colors focus-visible:ring-2"
            aria-label={t('documentRepository.uploadDialog.removeFile')}
          >
            <CloseIcon className="size-4" aria-hidden />
          </button>
        )}
      </div>
      {status === 'uploading' && <UploadProgressBar progress={progress} />}
    </li>
  );
}
