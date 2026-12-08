import { useMemo, useState, type ReactNode } from 'react';
import { Plus } from 'lucide-react';
import searchIcon from '../../assets/search.svg';
import { useFlowCopy } from '../../flow-i18n';
import { docTypeInfo, type OnboardingTemplate } from '../../onboarding';
import type { TemplateCardAction } from './TemplateCard';
import { TemplateGrid } from './TemplateGrid';
import { TemplateTypeFilter, type TemplateTypeOption } from './TemplateTypeFilter';

/** Title and intro of the template list; also shown above its loading and empty states. */
export function TemplatePanelHeading() {
  const { copy } = useFlowCopy();
  return (
    <div className="flex flex-col items-start gap-2 text-left">
      <h1 className="text-balance text-3xl font-medium tracking-[-0.01em] text-neutral-900">
        {copy.pickTemplateTitle}
      </h1>
      <p className="text-pretty text-sm leading-[22px] text-neutral-600">{copy.pickTemplateBody}</p>
    </div>
  );
}

/**
 * The template list (Figma "Draft Onboard - Choose Template - Filled"): search, a document-type
 * filter, "Upload Your Template" and the template grid.
 */
export function TemplatePanel({
  templates,
  onPick,
  onCreate,
  onAction,
  tabs,
  empty,
}: {
  templates: OnboardingTemplate[];
  onPick: (template: OnboardingTemplate) => void;
  onCreate: () => void;
  onAction?: (action: TemplateCardAction, template: OnboardingTemplate) => void;
  /** Source tabs, shown beside Create New Template. */
  tabs?: ReactNode;
  /** Shown in place of the grid while the library has no templates (empty, loading or failed). */
  empty?: ReactNode;
}) {
  const { copy, locale } = useFlowCopy();
  const [query, setQuery] = useState('');
  const [types, setTypes] = useState<Set<string>>(() => new Set());
  const needle = query.trim().toLowerCase();
  const visible = templates.filter(
    (template) =>
      (!needle || template.name[locale].toLowerCase().includes(needle)) &&
      (types.size === 0 || types.has(template.docTypeId)),
  );
  // Only the types the library actually has, in first-seen order.
  const typeOptions = useMemo(() => {
    const byId = new Map<string, TemplateTypeOption>();
    for (const template of templates) {
      if (byId.has(template.docTypeId)) continue;
      const info = docTypeInfo(template, locale);
      byId.set(template.docTypeId, {
        id: template.docTypeId,
        label: info.label,
        group: info.categoryLabel,
      });
    }
    return [...byId.values()];
  }, [templates, locale]);
  const filtering = needle.length > 0 || types.size > 0;

  return (
    <div className="flex w-full max-w-[1400px] flex-col gap-10 px-0 py-2 sm:px-5">
      <TemplatePanelHeading />

      <div className="flex w-full flex-col gap-6 pb-10">
        <div className="flex w-full flex-wrap items-center gap-3">
          {tabs}
          <label className="border-border-default focus-within:border-brand-600 focus-within:ring-brand-100 rounded-infinite hover:border-border-strong flex h-10 w-[400px] min-w-0 max-w-full items-center gap-2 border bg-white px-4 transition-[border-color,box-shadow] duration-150 focus-within:ring-[3px] sm:ml-auto">
            <img src={searchIcon} alt="" width={16} height={16} />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={copy.searchTemplates}
              aria-label={copy.searchTemplates}
              className="min-w-0 flex-1 bg-transparent text-sm text-neutral-900 outline-none placeholder:text-neutral-500"
            />
          </label>
          <TemplateTypeFilter options={typeOptions} value={types} onChange={setTypes} />
          <button
            type="button"
            onClick={onCreate}
            className="rounded-infinite focus-visible:ring-brand-600 flex min-h-10 shrink-0 items-center justify-center gap-2 whitespace-nowrap border border-neutral-700 bg-white px-5 py-2 text-base font-medium leading-5 tracking-[0.15px] text-neutral-800 outline-none transition-colors duration-150 hover:bg-neutral-50 focus-visible:ring-2"
          >
            <Plus aria-hidden="true" className="size-4" />
            {copy.uploadYourTemplate}
          </button>
        </div>

        {templates.length === 0 && empty ? (
          <div className="flex justify-center py-10">{empty}</div>
        ) : (
          <TemplateGrid templates={visible} onPick={onPick} onAction={onAction} />
        )}
        {visible.length === 0 && !(templates.length === 0 && empty) && (
          <p role="status" className="text-center text-sm text-neutral-500">
            {copy.noTemplatesFound}{' '}
            {filtering && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setTypes(new Set());
                }}
                className="text-link hover:text-link-hover focus-visible:ring-brand-600 rounded-xs font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-2"
              >
                {copy.clearFilters}
              </button>
            )}
          </p>
        )}
      </div>
    </div>
  );
}
