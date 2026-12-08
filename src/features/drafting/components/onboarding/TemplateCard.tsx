import { FileText, MoreVertical } from 'lucide-react';
import {
  DropdownContent,
  DropdownItem,
  DropdownPortal,
  DropdownRoot,
  DropdownSeparator,
  DropdownTrigger,
  cn,
} from '@business-control-ui/ui';
import { useFlowCopy } from '../../flow-i18n';

// Badge + corner tag colors per document category (Document Automation template list).
const CATEGORY_TONE: Record<string, { badge: string; tag: string }> = {
  agreement: { badge: 'bg-[#dbeafe] text-[#1e40af]', tag: 'bg-[#2563eb]' },
  contract: { badge: 'bg-[#d1fae5] text-[#065f46]', tag: 'bg-[#059669]' },
  company: { badge: 'bg-[#fef3c7] text-[#92400e]', tag: 'bg-[#d97706]' },
};

export type TemplateCardAction = 'view' | 'edit' | 'download' | 'rename' | 'delete';

/**
 * A template on the onboarding grid: a mock paper thumbnail over its name and type. The whole
 * card starts a draft; the "..." button beside the badge opens the template's actions.
 */
export function TemplateCard({
  name,
  docTypeLabel,
  categoryCode,
  actions = [],
  onClick,
  onAction,
}: {
  name: string;
  docTypeLabel: string;
  categoryCode: string;
  /** Menu items this template allows, in display order. Empty hides the "..." button. */
  actions?: TemplateCardAction[];
  onClick: () => void;
  onAction?: (action: TemplateCardAction) => void;
}) {
  const { copy } = useFlowCopy();
  // The hover button: Edit for the company's own templates, View for read-only ones.
  const hoverAction = actions.includes('edit') ? 'edit' : actions.includes('view') ? 'view' : null;
  // document-automation sends plural codes (`agreements`), the fixtures singular ones.
  const tone =
    CATEGORY_TONE[categoryCode] ??
    CATEGORY_TONE[categoryCode.replace(/s$/, '')] ??
    CATEGORY_TONE.contract;
  return (
    <div className="group/card relative h-full">
      <button
        type="button"
        onClick={onClick}
        aria-label={copy.startFromTemplate(name)}
        className="focus-visible:ring-brand-600 group flex h-full w-full min-w-0 cursor-pointer flex-col gap-3 rounded-2xl border border-[#e4e4e7] bg-white px-2.5 pb-3 pt-2.5 text-left shadow-[0_1px_2px_rgba(0,0,0,0.04)] outline-none transition-[border-color,box-shadow] duration-200 hover:border-[#d4d4d8] hover:shadow-md focus-visible:ring-2 focus-visible:ring-offset-2"
      >
        <div
          aria-hidden="true"
          className="relative flex h-[120px] justify-center overflow-hidden rounded-[10px] bg-[#f1f1f3] px-8 pt-[18px]"
        >
          {/* Clicks fall through to the card button; hover state is cosmetic. */}
          <span className="rounded-infinite absolute left-1/2 top-1/2 z-10 w-36 -translate-x-1/2 -translate-y-[40%] whitespace-nowrap bg-neutral-900 px-3 py-1.5 text-center text-xs font-medium text-white opacity-0 shadow-md transition-[opacity,transform,background-color] duration-200 ease-out hover:bg-neutral-700 active:bg-neutral-800 group-hover/card:-translate-y-1/2 group-hover/card:opacity-100 group-focus-visible:-translate-y-1/2 group-focus-visible:opacity-100 motion-reduce:transition-none">
            {copy.useThisTemplate}
          </span>
          <div className="rounded-t-xs flex w-full max-w-[232px] flex-col gap-1.5 bg-white px-4 pt-3.5 shadow-[0_4px_14px_rgba(0,0,0,0.08)] transition-transform duration-200 ease-out group-hover:-translate-y-1 motion-reduce:transition-none">
            <div className="flex items-center justify-between gap-2">
              <span className="truncate text-[7px] font-medium uppercase tracking-[0.08em] text-[#3f3f46]">
                {docTypeLabel}
              </span>
              <span className={cn('h-1.5 w-[18px] shrink-0 rounded-[2px]', tone.tag)} />
            </div>
            <span className="line-clamp-2 text-[9px] font-semibold leading-[normal] text-[#18181b]">
              {name}
            </span>
            <span className="h-1 w-[90%] rounded-[2px] bg-[#e4e4e7]" />
            <span className="h-1 w-[80%] rounded-[2px] bg-[#e4e4e7]" />
            <span className="h-1 w-[85%] rounded-[2px] bg-[#e4e4e7]" />
            <span className="text-[6px] font-semibold text-[#52525b]">&nbsp;</span>
            <span className="h-1 w-[90%] rounded-[2px] bg-[#ededf0]" />
            <span className="h-1 w-2/3 rounded-[2px] bg-[#ededf0]" />
          </div>
        </div>
        <div className="flex min-w-0 items-center gap-2.5 px-1">
          <FileText aria-hidden="true" className="size-5 shrink-0 text-[#3f3f46]" />
          <span className="min-w-0 flex-1 truncate text-sm font-medium text-[#18181b]">{name}</span>
          {docTypeLabel && (
            <span
              className={cn(
                'max-w-[45%] shrink-0 truncate rounded-full px-2 py-1 text-[11px] font-medium',
                tone.badge,
              )}
            >
              {docTypeLabel}
            </span>
          )}
        </div>
      </button>
      {hoverAction && (
        <button
          type="button"
          onClick={() => onAction?.(hoverAction)}
          className="rounded-infinite focus-visible:ring-brand-600 absolute left-1/2 top-[92px] z-20 w-36 -translate-x-1/2 translate-y-1 cursor-pointer whitespace-nowrap border border-neutral-200 bg-white px-3 py-1.5 text-center text-xs font-medium text-neutral-900 opacity-0 shadow-md outline-none transition-[opacity,transform,background-color,border-color] duration-200 ease-out hover:border-neutral-300 hover:bg-neutral-100 focus-visible:translate-y-0 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-offset-2 active:bg-neutral-200 group-hover/card:translate-y-0 group-hover/card:opacity-100 motion-reduce:transition-none"
        >
          {hoverAction === 'edit' ? copy.editTemplateCta : copy.viewTemplateCta}
        </button>
      )}
      {actions.length > 0 && (
        <TemplateCardMenu name={name} actions={actions} onAction={(a) => onAction?.(a)} />
      )}
    </div>
  );
}

const MENU_LABEL = {
  view: 'viewTemplateCta',
  edit: 'editTemplate',
  download: 'downloadTemplate',
  rename: 'renameTemplate',
  delete: 'deleteTemplate',
} as const;

function TemplateCardMenu({
  name,
  actions,
  onAction,
}: {
  name: string;
  actions: TemplateCardAction[];
  onAction: (action: TemplateCardAction) => void;
}) {
  const { copy } = useFlowCopy();
  const manage = actions.filter((a) => a === 'rename' || a === 'delete');
  const open = actions.filter((a) => a === 'view' || a === 'edit' || a === 'download');
  const item = (action: TemplateCardAction) => (
    <DropdownItem
      key={action}
      onSelect={() => onAction(action)}
      className={cn('text-sm', action === 'delete' ? 'text-red-700' : 'text-neutral-800')}
    >
      {copy[MENU_LABEL[action]]}
    </DropdownItem>
  );
  return (
    <DropdownRoot>
      <DropdownTrigger asChild>
        <button
          type="button"
          aria-label={copy.templateActions(name)}
          className="focus-visible:ring-brand-600 absolute right-4 top-4 flex size-7 cursor-pointer items-center justify-center rounded-full bg-white/90 text-neutral-600 shadow-[0_1px_2px_rgba(0,0,0,0.08)] outline-none transition-colors duration-150 hover:bg-neutral-100 hover:text-neutral-900 focus-visible:ring-2 data-[state=open]:bg-neutral-100"
        >
          <MoreVertical aria-hidden="true" className="size-4" />
        </button>
      </DropdownTrigger>
      <DropdownPortal>
        <DropdownContent align="end" className="min-w-48 rounded-md py-2">
          {open.map(item)}
          {open.length > 0 && manage.length > 0 && <DropdownSeparator />}
          {manage.map(item)}
        </DropdownContent>
      </DropdownPortal>
    </DropdownRoot>
  );
}
