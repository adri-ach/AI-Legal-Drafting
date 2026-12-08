import type { ReactNode } from 'react';
import { ArrowRight, Sparkles, Upload } from 'lucide-react';
import { DialogShell, cn } from '@business-control-ui/ui';
import { useDraftingLanguage } from '../../i18n';
import { useFlowCopy } from '../../flow-i18n';

/** "Show Upload or Draft options" — the first step after Create document. */
export function CreateDocumentDialog({
  open,
  onOpenChange,
  onDraft,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDraft: () => void;
}) {
  const { copy } = useFlowCopy();
  const { copy: base } = useDraftingLanguage();
  return (
    <DialogShell
      open={open}
      onOpenChange={onOpenChange}
      title={copy.createTitle}
      closeLabel={base.cancel}
      maxWidth="520px"
    >
      <div className="grid gap-3 p-6 sm:grid-cols-2">
        <OptionCard
          icon={<Upload className="size-5" />}
          title={copy.uploadOption}
          body={copy.uploadOptionBody}
          badge={copy.comingSoon}
          disabled
        />
        <OptionCard
          icon={<Sparkles className="size-5" />}
          title={copy.draftOption}
          body={copy.draftOptionBody}
          onClick={onDraft}
        />
      </div>
    </DialogShell>
  );
}

function OptionCard({
  icon,
  title,
  body,
  badge,
  disabled,
  onClick,
}: {
  icon: ReactNode;
  title: string;
  body: string;
  badge?: string;
  disabled?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={cn(
        'border-border-default group flex flex-col items-start gap-3 rounded-2xl border p-5 text-left transition-colors',
        disabled
          ? 'cursor-not-allowed bg-neutral-50 text-neutral-500'
          : 'hover:border-brand-accent hover:bg-progress-50 bg-white text-neutral-800',
      )}
    >
      <span className="flex w-full items-center justify-between">
        <span
          className={cn(
            'grid size-10 place-items-center rounded-xl',
            disabled ? 'bg-neutral-100' : 'bg-progress-50 text-link',
          )}
        >
          {icon}
        </span>
        {badge ? (
          <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-[11px] font-medium text-neutral-600">
            {badge}
          </span>
        ) : (
          <ArrowRight
            aria-hidden="true"
            className="text-link size-4 opacity-0 transition-opacity group-hover:opacity-100"
          />
        )}
      </span>
      <span className="text-base font-medium">{title}</span>
      <span className="text-sm leading-5 text-neutral-600">{body}</span>
    </button>
  );
}
