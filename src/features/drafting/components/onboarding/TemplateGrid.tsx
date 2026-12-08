import { useFlowCopy } from '../../flow-i18n';
import { docTypeInfo, templateActions, type OnboardingTemplate } from '../../onboarding';
import { TemplateCard } from './TemplateCard';
import type { TemplateCardAction } from './TemplateCard';

/** The "From Template" cards (Figma "Draft Onboard - Choose Template" grid). */
export function TemplateGrid({
  templates,
  onPick,
  onAction,
}: {
  templates: OnboardingTemplate[];
  onPick: (template: OnboardingTemplate) => void;
  onAction?: (action: TemplateCardAction, template: OnboardingTemplate) => void;
}) {
  const { locale } = useFlowCopy();
  return (
    <ul className="grid w-full grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-5">
      {templates.map((template) => {
        const info = docTypeInfo(template, locale);
        return (
          <li key={template.id} className="min-w-0">
            <TemplateCard
              name={template.name[locale]}
              docTypeLabel={info.label}
              categoryCode={info.categoryCode}
              actions={onAction ? templateActions(template) : []}
              onClick={() => onPick(template)}
              onAction={(action) => onAction?.(action, template)}
            />
          </li>
        );
      })}
    </ul>
  );
}
