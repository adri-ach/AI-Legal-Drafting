import { useState, type KeyboardEvent, type Ref } from 'react';
import { cn } from '@business-control-ui/ui';
import arrowIcon from '../../assets/arrow-right-alt.svg';
import { useFlowCopy } from '../../flow-i18n';

/**
 * "AI Draft" (Figma "Draft Onboard - AI Draft"): describe the document in a sentence and send
 * it; the questionnaire is prepared straight away. Continue needs a prompt.
 */
export function AiDraftPanel({
  onSubmit,
  textareaRef,
}: {
  onSubmit: (prompt: string) => void;
  /** Lets the page move focus here, e.g. after "Describe it to AI" is picked in the start guide. */
  textareaRef?: Ref<HTMLTextAreaElement>;
}) {
  const { copy } = useFlowCopy();
  const [prompt, setPrompt] = useState('');
  const canContinue = prompt.trim().length > 0;

  const submit = () => {
    if (canContinue) onSubmit(prompt.trim());
  };
  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key !== 'Enter' || e.shiftKey) return;
    e.preventDefault();
    submit();
  };

  return (
    <div className="flex w-[800px] max-w-full flex-col items-center gap-10 px-4 pt-8">
      <div className="flex w-full flex-col items-center gap-3 text-center">
        <h1 className="text-balance text-[28px] font-medium leading-tight tracking-[-0.01em] text-neutral-900">
          {copy.promptTitle}
        </h1>
        <p className="max-w-[780px] text-pretty text-sm leading-[22px] text-neutral-600">
          {copy.promptBody}
        </p>
      </div>

      <div className="relative w-[768px] max-w-full">
        {/* Soft brand glow, strongest at the left where the prompt starts. */}
        <div
          aria-hidden="true"
          className="from-brand-accent/20 via-brand-secondary/10 pointer-events-none absolute -inset-x-2 -inset-y-1 rounded-lg bg-gradient-to-r to-transparent blur-xl"
        />
        <div className="prompt-light-border shadow-xs relative flex flex-col gap-2 rounded-sm border border-neutral-200 bg-neutral-50 pb-3 transition-[border-color,box-shadow] duration-150 focus-within:border-neutral-300 focus-within:shadow-sm">
          <textarea
            ref={textareaRef}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder={copy.promptPlaceholder}
            aria-label={copy.promptTitle}
            rows={2}
            className="field-sizing-content max-h-48 min-h-[56px] w-full resize-none bg-transparent px-4 pb-1 pt-3.5 text-base text-neutral-800 outline-none placeholder:text-neutral-500"
          />
          <div className="flex justify-end px-3">
            <button
              type="button"
              aria-label={copy.promptSend}
              disabled={!canContinue}
              onClick={submit}
              className={cn(
                'focus-visible:ring-brand-600 rounded-infinite grid size-10 place-items-center outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-offset-2',
                canContinue
                  ? 'bg-brand-600 hover:bg-brand-700 active:bg-brand-800 cursor-pointer'
                  : 'cursor-default bg-neutral-200',
              )}
            >
              <img
                src={arrowIcon}
                alt=""
                width={20}
                height={20}
                className={cn(canContinue && 'brightness-0 invert')}
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
