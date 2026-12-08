import { useState } from 'react';
import { Checkbox, DialogShell, cn } from '@business-control-ui/ui';
import arrowIcon from '../../assets/arrow-right-alt.svg';
import { useFlowCopy } from '../../flow-i18n';

export type StartGuideChoice = 'ai' | 'library' | 'upload';

interface StartDraftGuideDialogProps {
  open: boolean;
  onClose: (dontShowAgain: boolean) => void;
  onChoose: (choice: StartGuideChoice, dontShowAgain: boolean) => void;
  /** Runs as the dialog closes, before Radix returns focus to the element that opened it. */
  onCloseAutoFocus?: (event: Event) => void;
}

/**
 * Shown on Home until dismissed for good: the three ways to start a draft — describe it to AI
 * (the prompt box on Home), from the template library (My Template), or from the user's own
 * .docx (the save-as-template upload page).
 */
export function StartDraftGuideDialog({
  open,
  onClose,
  onChoose,
  onCloseAutoFocus,
}: StartDraftGuideDialogProps) {
  const { copy } = useFlowCopy();
  const [choice, setChoice] = useState<StartGuideChoice | null>(null);
  const [dontShowAgain, setDontShowAgain] = useState(false);

  const options = [
    { id: 'ai' as const, title: copy.startGuideAiTitle, body: copy.startGuideAiBody },
    {
      id: 'library' as const,
      title: copy.startGuideLibraryTitle,
      body: copy.startGuideLibraryBody,
    },
    // Hidden for now: the "upload your own .docx" start option.
    // { id: 'upload' as const, title: copy.startGuideUploadTitle, body: copy.startGuideUploadBody },
  ];

  return (
    <DialogShell
      open={open}
      onOpenChange={(next) => !next && onClose(dontShowAgain)}
      title={copy.startGuideTitle}
      closeLabel={copy.cancelAction}
      maxWidth="880px"
      scrollable
      contentProps={{ onCloseAutoFocus }}
      zClassName="z-[70]"
      footer={
        <div className="flex w-full flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <label className="flex cursor-pointer items-center gap-2 text-sm text-neutral-700">
            <Checkbox checked={dontShowAgain} onChange={setDontShowAgain} />
            {copy.startGuideDontShow}
          </label>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => onClose(dontShowAgain)}
              className="rounded-infinite focus-visible:ring-brand-600 h-10 border border-neutral-200 px-5 text-sm font-medium text-neutral-800 outline-none hover:bg-neutral-100 focus-visible:ring-2"
            >
              {copy.cancelAction}
            </button>
            <button
              type="button"
              disabled={!choice}
              onClick={() => choice && onChoose(choice, dontShowAgain)}
              className="rounded-infinite focus-visible:ring-brand-600 h-10 bg-neutral-900 px-5 text-sm font-medium text-white outline-none hover:bg-neutral-800 focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-40"
            >
              {copy.startGuideContinue}
            </button>
          </div>
        </div>
      }
    >
      <div
        role="radiogroup"
        aria-label={copy.startGuideTitle}
        className="grid grid-cols-1 gap-4 p-6 sm:grid-cols-2"
      >
        {options.map((option) => {
          const selected = choice === option.id;
          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => setChoice(option.id)}
              className={cn(
                'focus-visible:ring-brand-600 flex flex-col gap-3 rounded-md border p-3 text-left outline-none transition-colors focus-visible:ring-2',
                selected
                  ? 'border-[#003eb8] bg-[#003eb8]/[0.03]'
                  : 'border-neutral-200 hover:border-neutral-300',
              )}
            >
              <span className="relative isolate flex h-24 items-end justify-center overflow-hidden rounded-sm bg-neutral-100 sm:h-32">
                <GuideArt kind={option.id} />
                <span
                  aria-hidden="true"
                  className={cn(
                    'absolute right-3 top-3 flex size-5 items-center justify-center rounded-full border bg-white',
                    selected ? 'border-[#003eb8]' : 'border-neutral-300',
                  )}
                >
                  {selected && <span className="size-2.5 rounded-full bg-[#003eb8]" />}
                </span>
              </span>
              <span className="flex flex-col gap-1 px-1 pb-1">
                <span className="text-base font-semibold text-neutral-900">{option.title}</span>
                <span className="text-pretty text-sm text-neutral-600">{option.body}</span>
              </span>
            </button>
          );
        })}
      </div>
    </DialogShell>
  );
}

/**
 * Miniature product UI for each option: the prompt box mid-typing, a template page from the library, and a Word page with its .docx badge. Pages hang from the tile's foot and are cropped
 * by it; everything stays clear of the radio in the top-right corner.
 */
function GuideArt({ kind }: { kind: StartGuideChoice }) {
  if (kind === 'ai') {
    return (
      // A small copy of Home's prompt box (AiDraftPanel) mid-typing: the brand glow, the gray
      // field, the text, then the live send button on its own row. Sits low in the tile, and on
      // narrow screens stays narrow, so it never runs under the radio.
      <span className="relative mx-4 mb-3 w-full max-w-52 sm:mb-4 sm:max-w-none">
        <BrandGlow />
        <span className="shadow-xs relative flex flex-col gap-1 rounded-sm border border-neutral-200 bg-neutral-50 px-2.5 pb-2 pt-2.5">
          <span className="text-xs leading-[18px] text-neutral-800">
            create draft NDA for vendor
            <span className="bg-brand-accent ml-px inline-block h-3.5 w-px align-[-2px] motion-safe:animate-pulse" />
          </span>
          <span className="bg-brand-600 rounded-infinite grid size-6 place-items-center self-end">
            <img src={arrowIcon} alt="" width={12} height={12} className="brightness-0 invert" />
          </span>
        </span>
      </span>
    );
  }
  if (kind === 'library') {
    return (
      // Both pages share one height so their tops line up, low enough to clear the radio.
      <span className="rounded-t-xs relative flex h-20 w-44 flex-col gap-1.5 bg-white px-3.5 pt-3.5 shadow-[0_1px_2px_rgba(0,0,0,0.06),0_4px_12px_rgba(0,0,0,0.06)] sm:h-[88px]">
        <BrandGlow behind />
        <span className="flex items-center justify-between gap-2">
          <span className="text-[8px] font-medium uppercase leading-tight tracking-wider text-neutral-600">
            Service agreement
          </span>
          <span className="h-1.5 w-5 shrink-0 rounded-full bg-[#3b64e0]" />
        </span>
        <span className="text-[11px] font-semibold leading-tight text-neutral-900">
          Services agreement-draft
        </span>
        <span className="mt-0.5 h-1.5 w-full rounded bg-neutral-200" />
        <span className="h-1.5 w-11/12 rounded bg-neutral-200" />
        <span className="h-1.5 w-3/5 rounded bg-neutral-200" />
      </span>
    );
  }
  return (
    <span className="rounded-t-xs relative flex h-20 w-40 flex-col gap-2 bg-white px-3.5 pt-3.5 shadow-[0_1px_2px_rgba(0,0,0,0.06),0_4px_12px_rgba(0,0,0,0.06)] sm:h-[88px]">
      <BrandGlow behind />
      <span className="h-1.5 w-full rounded bg-neutral-200" />
      <span className="h-1.5 w-4/5 rounded bg-neutral-200" />
      <span className="h-1.5 w-2/3 rounded bg-neutral-200" />
      <span className="mt-0.5 w-fit rounded bg-[#003eb8] px-1.5 py-0.5 text-[10px] font-semibold leading-tight text-white">
        DOCX
      </span>
    </span>
  );
}

/**
 * The soft brand-blue glow behind each illustration, strongest at the left. `behind` puts it
 * under the element it sits inside (that element must be `relative`), for pages that are their
 * own surface.
 */
function BrandGlow({ behind = false }: { behind?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'from-brand-accent/25 via-brand-secondary/15 pointer-events-none absolute -inset-x-1.5 -inset-y-1 rounded-md bg-gradient-to-r to-transparent blur-md',
        behind && '-z-10',
      )}
    />
  );
}
