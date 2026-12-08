import { ArrowLeft } from 'lucide-react';
import { Button, cn } from '@business-control-ui/ui';
import { useFlowCopy } from '../../flow-i18n';
import { HeaderDivider } from '../editor/header-parts';
import { actionLabel } from '../editor/header-styles';
import { ExpertHelpAction } from '../flow/ExpertHelpAction';

interface TemplateViewHeaderProps {
  title: string;
  onBack(): void;
  onUse(): void;
  /** "Use This Template" is starting the draft. */
  busy?: boolean;
}

/**
 * Header of a read-only template (Figma "Header - Template Editor Page", 1389:13654): back to
 * Templates, the template name with its "Achilles’s Template · Read-only" chip, expert help and
 * "Use This Template".
 */
export function TemplateViewHeader({
  title,
  onBack,
  onUse,
  busy = false,
}: TemplateViewHeaderProps) {
  const { copy } = useFlowCopy();
  return (
    <header className="relative z-10 flex min-h-16 shrink-0 flex-wrap items-center gap-x-4 gap-y-2 bg-white px-6 py-2 shadow-[0_1px_2px_rgba(0,0,0,0.1)]">
      <button
        type="button"
        onClick={onBack}
        className="text-link flex h-10 shrink-0 items-center gap-2 rounded px-1 text-sm font-medium hover:underline"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        {copy.backToTemplates}
      </button>
      <span aria-hidden="true" className="bg-border-subtle h-8 w-px" />

      <div className="flex min-w-0 flex-1 items-center gap-4">
        <h1 className="truncate text-lg font-medium leading-7 text-neutral-900">{title}</h1>
        <span className="shrink-0 rounded-full bg-neutral-100 px-2 py-1 text-[11px] font-medium text-neutral-600">
          {copy.achillesReadOnlyChip}
        </span>
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-4">
        <ExpertHelpAction />
        <HeaderDivider />
        <Button
          type="button"
          disabled={busy}
          onClick={onUse}
          className={cn(actionLabel, 'rounded-full')}
        >
          {copy.useThisTemplateAction}
        </Button>
      </div>
    </header>
  );
}
