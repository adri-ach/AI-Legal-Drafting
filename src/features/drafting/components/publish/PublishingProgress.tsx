import { CheckCircle2, Loader2 } from 'lucide-react';
import { useShareCopy } from '../../share-i18n';

/** "Finish drafting and save the final Word version" → "Convert Word to PDF". */
export function PublishingProgress({ step }: { step: 'word' | 'pdf' }) {
  const { copy } = useShareCopy();
  const steps = [
    { key: 'word', label: copy.publishingWord },
    { key: 'pdf', label: copy.publishingPdf },
  ] as const;
  const current = steps.findIndex((item) => item.key === step);
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-[var(--z-toast)] grid place-items-center bg-neutral-900/30 px-4"
    >
      <div className="shadow-elevation-2 flex w-full max-w-[400px] flex-col gap-4 rounded-2xl bg-white p-6">
        <p className="text-lg font-medium text-neutral-800">{copy.publishingTitle}</p>
        <ol className="flex flex-col gap-3">
          {steps.map((item, index) => (
            <li key={item.key} className="flex items-center gap-3 text-sm">
              {index < current ? (
                <CheckCircle2 aria-hidden="true" className="text-success-600 size-5" />
              ) : index === current ? (
                <Loader2 aria-hidden="true" className="text-progress-600 size-5 animate-spin" />
              ) : (
                <span className="size-5 rounded-full border-2 border-neutral-200" />
              )}
              <span className={index > current ? 'text-neutral-400' : 'text-neutral-800'}>
                {item.label}
              </span>
            </li>
          ))}
        </ol>
        <p className="text-xs text-neutral-500">{copy.pdfNotice}</p>
      </div>
    </div>
  );
}
