import { Sparkles } from 'lucide-react';

/** "Show loading state" while the (mock) AI model prepares the questionnaire or the draft. */
export function AiLoading({ title, body }: { title: string; body: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-1 flex-col items-center justify-center gap-5 px-6 py-16 text-center"
    >
      <span className="relative grid size-16 place-items-center">
        <span className="border-progress-50 border-t-brand-accent absolute inset-0 animate-spin rounded-full border-4" />
        <Sparkles aria-hidden="true" className="text-link size-6" />
      </span>
      <div className="flex max-w-[360px] flex-col gap-1.5">
        <p className="text-lg font-medium text-neutral-800">{title}</p>
        <p className="text-sm leading-5 text-neutral-600">{body}</p>
      </div>
    </div>
  );
}
