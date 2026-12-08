import { useCallback, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import { useTranslation } from 'react-i18next';
import { Button, DialogClose, DialogShell } from '@business-control-ui/ui';
import { useDocumentActions } from '../context';
import { useDocumentUpload, type DocumentUploadStrategy } from '../hooks/use-document-upload';
import { CloseIcon } from './icons';
import { UploadDropzone } from './UploadDropzone';
import { UploadFileRow } from './UploadFileRow';

interface DocumentUploadDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  strategy: DocumentUploadStrategy;
  /** Files already chosen outside the dialog (e.g. dropped on the page), queued when it opens. */
  initialFiles?: File[];
}

export function DocumentUploadDialog({
  open,
  onOpenChange,
  strategy,
  initialFiles,
}: DocumentUploadDialogProps) {
  const { t } = useTranslation();
  const { toast } = useDocumentActions();
  const upload = useDocumentUpload(strategy);
  const { addFiles, reset } = upload;
  const onDrop = useCallback((files: File[]) => addFiles(files), [addFiles]);
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    disabled: upload.isUploading,
    multiple: true,
  });

  useEffect(() => {
    if (!open) reset();
  }, [open, reset]);

  useEffect(() => {
    if (open && initialFiles?.length) addFiles(initialFiles);
  }, [open, initialFiles, addFiles]);

  const { hasCompleted, successCount, failedCount } = upload;
  const finish = useCallback(() => {
    if (successCount > 0 && failedCount === 0) {
      toast.success(t('documentRepository.uploadDialog.toastSuccess', { count: successCount }));
    } else if (successCount > 0) {
      toast.error(
        t('documentRepository.uploadDialog.toastPartial', {
          success: successCount,
          failed: failedCount,
        }),
      );
    }
    onOpenChange(false);
  }, [successCount, failedCount, toast, t, onOpenChange]);

  // Close on its own once every file uploaded; the short pause lets the 100% / check register.
  // With failures the dialog stays open so errors can be read, retried or dismissed via Done.
  useEffect(() => {
    if (!open || !hasCompleted || failedCount > 0 || successCount === 0) return;
    const timer = setTimeout(finish, 700);
    return () => clearTimeout(timer);
  }, [open, hasCompleted, failedCount, successCount, finish]);

  const handleUploadOrDone = () => {
    if (!hasCompleted) return void upload.startUpload();
    finish();
  };

  const buttonLabel = upload.hasCompleted
    ? t('documentRepository.uploadDialog.done')
    : upload.pendingCount > 0
      ? t('documentRepository.uploadDialog.uploadCount', { count: upload.pendingCount })
      : t('documentRepository.uploadDialog.upload');

  return (
    <DialogShell
      open={open}
      onOpenChange={onOpenChange}
      title={t('documentRepository.uploadDialog.title')}
      closeIcon={<CloseIcon className="size-6" />}
      maxWidth="640px"
    >
      <div className="px-6 py-6">
        <UploadDropzone
          {...getRootProps()}
          isDragActive={isDragActive}
          className={upload.isUploading ? 'pointer-events-none opacity-50' : ''}
        >
          <input {...getInputProps()} />
        </UploadDropzone>
        {!upload.isEmpty && (
          <ul className="mt-4 max-h-60 space-y-2 overflow-y-auto">
            {Object.values(upload.files).map((item) => (
              <UploadFileRow
                key={item.file.name}
                item={item}
                onRemove={() => upload.removeFile(item.file.name)}
              />
            ))}
          </ul>
        )}
      </div>
      <div className="flex items-center justify-between border-t border-neutral-100 px-6 py-5">
        <DialogClose asChild>
          <Button type="button" variant="outline-secondary" size="md" disabled={upload.isUploading}>
            {t('documentRepository.uploadDialog.cancel')}
          </Button>
        </DialogClose>
        <Button
          type="button"
          variant="primary"
          size="md"
          disabled={upload.isUploading || upload.isEmpty || !strategy.isReady}
          onClick={handleUploadOrDone}
        >
          {buttonLabel}
        </Button>
      </div>
    </DialogShell>
  );
}
