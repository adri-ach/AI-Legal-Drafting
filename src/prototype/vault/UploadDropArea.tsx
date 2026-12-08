import { useCallback, type ReactNode, type SyntheticEvent } from 'react';
import { useDropzone } from 'react-dropzone';
import { useTranslation } from 'react-i18next';
import { CloudUpload, Folder } from 'lucide-react';
import { useUploadStore } from './upload-store';

/**
 * Drawers and dialogs rendered from inside the area are portals: React still bubbles their drag
 * events here. They are not part of the area, so leave their drops to them.
 */
function ignorePortalEvents(event: SyntheticEvent) {
  if (!event.currentTarget.contains(event.target as Node)) event.stopPropagation();
}

interface UploadDropAreaProps {
  parentId: string | null;
  /** Name of the folder the files will land in, shown while dragging. */
  folderName: string;
  children: (openFilePicker: () => void) => ReactNode;
}

/** Invisible until files are dragged over it, then the whole area becomes the drop target. */
export function UploadDropArea({ parentId, folderName, children }: UploadDropAreaProps) {
  const { t } = useTranslation();
  const addFiles = useUploadStore((s) => s.addFiles);
  const onDrop = useCallback(
    (files: File[]) => {
      if (files.length) addFiles(files, parentId);
    },
    [addFiles, parentId],
  );
  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    multiple: true,
    noClick: true,
    noKeyboard: true,
    onDrop,
  });

  return (
    <div
      {...getRootProps({
        className: 'relative flex min-h-0 min-w-0 flex-1 flex-col',
        onDragEnter: ignorePortalEvents,
        onDragOver: ignorePortalEvents,
        onDragLeave: ignorePortalEvents,
        onDrop: ignorePortalEvents,
      })}
    >
      <input {...getInputProps()} />
      {children(open)}

      {isDragActive && (
        <div
          role="status"
          className="border-brand-accent bg-brand-accent/10 pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-end gap-3 rounded-lg border-2 pb-6"
        >
          <CloudUpload className="text-brand-accent size-16 motion-safe:animate-bounce" />
          <div className="bg-brand-accent flex max-w-[80%] flex-col items-center gap-1 rounded-full px-10 py-3 text-sm text-white shadow-lg">
            <p>{t('documentRepository.driveUpload.dropHint')}</p>
            <p className="flex max-w-full items-center gap-2 font-medium">
              <Folder className="size-4 shrink-0" aria-hidden />
              <span className="truncate">{folderName}</span>
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
