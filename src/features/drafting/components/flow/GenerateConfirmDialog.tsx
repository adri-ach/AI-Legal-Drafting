import { useState } from 'react';
import { Checkbox, DialogShell } from '@business-control-ui/ui';
import { Coins, Sparkles } from 'lucide-react';
import { useFlowCopy } from '../../flow-i18n';

interface GenerateConfirmDialogProps {
  open: boolean;
  /** `extract` finds a template's placeholders; `draft` generates a document. */
  kind: 'draft' | 'extract';
  /** AI tokens left before this action. */
  balance: number;
  onCancel: () => void;
  onConfirm: (dontShowAgain: boolean) => void;
}

/**
 * Asked before an AI action: extracting placeholders or generating a document deducts tokens.
 * "Don't show this again" only takes effect when the user confirms.
 */
export function GenerateConfirmDialog({
  open,
  kind,
  balance,
  onCancel,
  onConfirm,
}: GenerateConfirmDialogProps) {
  const { copy } = useFlowCopy();
  const [dontShowAgain, setDontShowAgain] = useState(false);

  return (
    <DialogShell
      open={open}
      onOpenChange={(next) => !next && onCancel()}
      title={kind === 'extract' ? copy.extractConfirmTitle : copy.generateConfirmTitle}
      closeLabel={copy.cancelAction}
      maxWidth="480px"
      contentClassName="rounded-lg"
      shadowClassName="shadow-[0_20px_24px_rgba(0,0,0,0.16),0_2px_3px_rgba(0,0,0,0.08)]"
      headerClassName="border-b-0 pb-3 pl-6 pr-5 pt-6"
      titleClassName="text-[20px] leading-7"
      footerClassName="border-t-0 py-6"
      footer={
        <div className="flex w-full flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <label className="flex cursor-pointer items-center gap-2 whitespace-nowrap text-sm text-neutral-600">
            <Checkbox checked={dontShowAgain} onChange={setDontShowAgain} />
            {copy.startGuideDontShow}
          </label>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onCancel}
              className="rounded-infinite focus-visible:ring-brand-600 h-10 shrink-0 whitespace-nowrap border border-neutral-200 px-5 text-sm font-medium text-neutral-800 outline-none hover:bg-neutral-100 focus-visible:ring-2"
            >
              {copy.cancelAction}
            </button>
            <button
              type="button"
              onClick={() => onConfirm(dontShowAgain)}
              disabled={balance <= 0}
              className="rounded-infinite focus-visible:ring-brand-600 flex h-10 shrink-0 items-center gap-2 whitespace-nowrap bg-neutral-900 px-5 text-sm font-medium text-white outline-none hover:bg-neutral-800 focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-neutral-200 disabled:text-neutral-500"
            >
              <Sparkles aria-hidden="true" className="size-3.5 shrink-0" />
              {copy.confirmGenerate}
            </button>
          </div>
        </div>
      }
    >
      <div className="flex flex-col gap-4 px-6 text-sm leading-[1.6] text-neutral-600">
        <p className="text-neutral-800">
          {kind === 'extract'
            ? copy.extractConfirmBody
            : `${copy.generateConfirmBody} ${copy.generateConfirmDeduct}`}
        </p>
        <div className="from-brand-accent/15 via-brand-secondary/10 border-brand-accent/15 flex items-center justify-between gap-4 rounded-lg border bg-gradient-to-r to-white px-4 py-3.5">
          <span className="flex items-center gap-2.5 font-medium text-neutral-800">
            <span className="bg-brand-accent flex size-7 shrink-0 items-center justify-center rounded-full text-white">
              <Coins aria-hidden="true" className="size-3.5" />
            </span>
            {copy.currentBalance}
          </span>
          <span className="text-base font-semibold tabular-nums text-neutral-900">
            {copy.tokensCount(balance)}
          </span>
        </div>
        {balance <= 0 && (
          <p role="alert" className="text-error-600">
            {copy.noTokensLeft}
          </p>
        )}
      </div>
    </DialogShell>
  );
}
