import { RefreshCw } from 'lucide-react';
import { useFlowCopy } from '../../flow-i18n';
import { docTypeInfo, type OnboardingTemplate } from '../../onboarding';
import { NoTemplatesState } from './NoTemplatesState';
import { TemplateCard } from './TemplateCard';

/**
 * "Start draft from template" under the AI Draft prompt (Figma "Draft Onboard - AI Draft - With
 * All Templates"): the newest templates as cards and "Browse all" to the full list. Cards only
 * start a draft — editing, renaming and deleting live on the list.
 */
export function TemplateHighlights({
  templates,
  loading,
  error,
  onRetry,
  onPick,
  onBrowseAll,
  onCreate,
}: {
  templates: OnboardingTemplate[];
  loading: boolean;
  error: boolean;
  onRetry: () => void;
  onPick: (template: OnboardingTemplate) => void;
  onBrowseAll: () => void;
  onCreate: () => void;
}) {
  const { copy, locale } = useFlowCopy();
  const empty = !loading && !error && templates.length === 0;

  return (
    <section
      aria-labelledby="template-highlights-title"
      className="flex w-[768px] max-w-full flex-col gap-4"
    >
      <div className="flex items-center justify-between gap-3">
        <h2 id="template-highlights-title" className="text-sm font-medium text-neutral-900">
          {copy.promptStartFromTemplate}
        </h2>
        <button
          type="button"
          onClick={onBrowseAll}
          className="text-link hover:text-link-hover focus-visible:ring-brand-600 rounded-xs text-sm font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-2"
        >
          {copy.promptAllTemplates}
        </button>
      </div>

      {loading ? (
        <ul role="status" aria-label={copy.templatesLoading} className={GRID}>
          {[0, 1, 2].map((index) => (
            <li
              key={index}
              className="h-[176px] animate-pulse rounded-2xl border border-[#e4e4e7] bg-neutral-50 motion-reduce:animate-none"
            />
          ))}
        </ul>
      ) : error ? (
        <div role="alert" className="flex flex-col items-center gap-3 py-6 text-center">
          <p className="max-w-[40ch] text-pretty text-sm text-neutral-600">
            {copy.templatesLoadFailed}
          </p>
          <button
            type="button"
            onClick={onRetry}
            className="border-border-strong rounded-infinite focus-visible:ring-brand-600 flex h-9 items-center gap-2 border bg-white px-4 text-sm font-medium text-neutral-800 outline-none transition-colors duration-150 hover:bg-neutral-100 focus-visible:ring-2"
          >
            <RefreshCw aria-hidden="true" className="size-4" />
            {copy.templatesRetry}
          </button>
        </div>
      ) : empty ? (
        <NoTemplatesState onCreate={onCreate} />
      ) : (
        <ul className={GRID}>
          {templates.map((template) => {
            const info = docTypeInfo(template, locale);
            return (
              <li key={template.id} className="min-w-0">
                <TemplateCard
                  name={template.name[locale]}
                  docTypeLabel={info.label}
                  categoryCode={info.categoryCode}
                  onClick={() => onPick(template)}
                />
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

const GRID = 'grid w-full grid-cols-1 gap-4 sm:grid-cols-3';
