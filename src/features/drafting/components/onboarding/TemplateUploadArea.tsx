import { useRef, useState, type DragEvent, type KeyboardEvent } from 'react';
import { cn } from '@business-control-ui/ui';
import { useFlowCopy } from '../../flow-i18n';
import { DocxUploadIllustration } from '../flow/DocxUploadIllustration';

const isDocx = (file: File) => file.name.toLowerCase().endsWith('.docx');

/**
 * Dashed .docx drop area filling the preview pane of Save as template (Figma "Upload file").
 * Hands the chosen file straight to the parent.
 */
export function TemplateUploadArea({ onFile }: { onFile: (file: File) => void }) {
  const { copy } = useFlowCopy();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const accept = (file: File | undefined) => {
    if (!file) return;
    if (!isDocx(file)) {
      setError(copy.wrongFileType);
      return;
    }
    setError(null);
    onFile(file);
  };
  const onDrop = (event: DragEvent) => {
    event.preventDefault();
    setDragging(false);
    accept(event.dataTransfer.files[0]);
  };
  const openPicker = () => inputRef.current?.click();
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.target !== event.currentTarget) return;
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    openPicker();
  };

  return (
    <div className="flex h-full flex-col gap-2">
      <div
        role="button"
        tabIndex={0}
        aria-label={copy.uploadTemplate}
        onClick={openPicker}
        onKeyDown={onKeyDown}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={cn(
          'focus-visible:ring-brand-600 group flex cursor-pointer flex-col items-center justify-center border border-dashed text-center outline-none transition-[border-color,background-color] duration-200 focus-visible:ring-2 focus-visible:ring-offset-2',
          'min-h-[320px] flex-1 gap-4 rounded-xl border-2 px-6 py-12',
          dragging
            ? 'border-brand-600 bg-brand-50'
            : 'hover:bg-brand-50/50 border-[rgba(0,92,255,0.5)] bg-transparent hover:border-[#005cff]',
          error && !dragging && 'border-error-600',
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          aria-label={copy.uploadTemplate}
          className="sr-only"
          tabIndex={-1}
          onClick={(event) => event.stopPropagation()}
          onChange={(event) => {
            accept(event.target.files?.[0]);
            event.target.value = '';
          }}
        />
        <DocxUploadIllustration isDragging={dragging} />
        <div className="flex flex-col items-center gap-1.5 text-center" aria-live="polite">
          <p className="text-[22px] font-semibold leading-8 text-neutral-900">
            {dragging ? copy.uploadZoneDropActive : copy.uploadDraftTitle}
          </p>
          <p className="text-sm text-neutral-500">{copy.uploadZoneFormat}</p>
          <p className="text-sm text-neutral-500">
            {copy.uploadDraftHint}
            <span className="font-medium text-[#005cff] underline-offset-4 group-hover:underline">
              {copy.uploadDraftBrowse}
            </span>
          </p>
        </div>
      </div>
      {error && (
        <p role="alert" className="text-error-600 text-sm">
          {error}
        </p>
      )}
    </div>
  );
}
