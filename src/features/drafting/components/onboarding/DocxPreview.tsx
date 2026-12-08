import { useEffect, useRef, useState } from 'react';
import { renderAsync } from 'docx-preview';
import { FileText } from 'lucide-react';
import { useFlowCopy } from '../../flow-i18n';

type Status = 'loading' | 'ready' | 'failed';

/** The uploaded .docx rendered as paged paper (docx-preview), scrolled inside its pane. */
export function DocxPreview({ file }: { file: File }) {
  const { copy } = useFlowCopy();
  const bodyRef = useRef<HTMLDivElement>(null);
  const styleRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<Status>('loading');

  useEffect(() => {
    const body = bodyRef.current;
    const styles = styleRef.current;
    if (!body || !styles) return;
    let cancelled = false;
    setStatus('loading');
    renderAsync(file, body, styles, {
      className: 'docx',
      inWrapper: true,
      breakPages: true,
      ignoreLastRenderedPageBreak: true,
    })
      .then(() => !cancelled && setStatus('ready'))
      .catch(() => !cancelled && setStatus('failed'));
    return () => {
      cancelled = true;
      body.replaceChildren();
      styles.replaceChildren();
    };
  }, [file]);

  return (
    <div
      aria-label={copy.templatePreview(file.name)}
      aria-busy={status === 'loading'}
      className="relative h-full min-h-[320px] overflow-auto"
    >
      <div ref={styleRef} hidden />
      <div
        ref={bodyRef}
        style={{ zoom: 0.72 }}
        className="w-fit min-w-full px-6 py-6 [&_.docx-wrapper>section]:!mb-6 [&_.docx-wrapper>section]:shadow-[0_1px_4px_rgb(0_0_0/0.12)] [&_.docx-wrapper]:!bg-transparent [&_.docx-wrapper]:!p-0"
        hidden={status === 'failed'}
      />
      {status === 'loading' && (
        <p
          role="status"
          className="absolute inset-0 grid place-items-center text-sm text-neutral-500"
        >
          {copy.templatePreviewLoading}
        </p>
      )}
      {status === 'failed' && (
        <div className="flex h-full flex-col items-center justify-center gap-3 px-8 text-center">
          <FileText aria-hidden="true" className="size-10 text-neutral-400" />
          <p className="text-sm font-medium text-neutral-800">{file.name}</p>
          <p className="text-sm text-neutral-500">{copy.templatePreviewFailed}</p>
        </div>
      )}
    </div>
  );
}
