import type { ComponentProps } from 'react';
import { useTranslation } from 'react-i18next';
import { DropzoneIllustrationIcon } from './icons';

export interface UploadDropzoneProps extends ComponentProps<'div'> {
  isDragActive: boolean;
  /** A short, text-only box, for a drop zone that shares a page with a form. */
  compact?: boolean;
}

/**
 * The look of an upload drop zone. The host wires the behaviour: spread react-dropzone's root
 * props onto it, or pass its own click and keyboard handlers. Children carry the file input.
 */
export function UploadDropzone({
  isDragActive,
  compact = false,
  className = '',
  children,
  ...props
}: UploadDropzoneProps) {
  const { t } = useTranslation();

  return (
    <div
      {...props}
      className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed px-6 text-center transition-colors ${compact ? 'py-5' : 'py-8'} ${
        isDragActive
          ? 'border-brand-accent bg-progress-50'
          : 'border-border-strong hover:border-neutral-500 hover:bg-neutral-50'
      } ${className}`}
    >
      {children}
      {!compact && (
        <div
          className={`rounded-infinite mb-4 flex size-20 items-center justify-center border border-dashed ${
            isDragActive
              ? 'border-brand-accent bg-neutral-0'
              : 'border-border-default bg-neutral-50'
          }`}
        >
          <DropzoneIllustrationIcon className="size-12" aria-hidden />
        </div>
      )}
      {isDragActive ? (
        <p className="text-sm font-semibold text-neutral-900">
          {t('documentRepository.uploadDialog.dropzoneActive')}
        </p>
      ) : (
        <p className="text-sm text-neutral-600">
          {t('documentRepository.uploadDialog.dropzoneLead')}{' '}
          <span className="text-link font-medium">
            {t('documentRepository.uploadDialog.dropzoneLink')}
          </span>
        </p>
      )}
      <p className="mt-1 text-xs text-neutral-500">
        {t('documentRepository.uploadDialog.supportedFormats')}
      </p>
    </div>
  );
}
