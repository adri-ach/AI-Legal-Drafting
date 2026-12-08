import { useMemo } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { PreparingQuestionnaire } from '../components/flow/PreparingQuestionnaire';
import { TemplatePreview } from '../components/template/TemplatePreview';
import { TemplateViewHeader } from '../components/template/TemplateViewHeader';
import { findAchillesTemplate } from '../fixtures/achilles-templates';
import { useFlowCopy } from '../flow-i18n';
import { templateFromFixture } from '../generated-template';
import { useStartTemplateDraft } from '../hooks/use-start-template-draft';
import { GenerateConfirmDialog } from '../components/flow/GenerateConfirmDialog';
import { useGenerateConfirm } from '../hooks/use-generate-confirm';

/**
 * One of Achilles's ready-made templates, opened to look at: the document read-only beside its
 * dynamic fields, which can't be changed. "Use This Template" starts a draft from it.
 */
export function AchillesTemplatePage({
  templateId,
  folderId,
}: {
  templateId: string;
  folderId: string | null;
}) {
  const { copy, locale } = useFlowCopy();
  const navigate = useNavigate();
  const template = findAchillesTemplate(templateId);
  const { starting, startingName, start } = useStartTemplateDraft(folderId);
  const confirmStart = useGenerateConfirm(start);
  const source = useMemo(
    () => template && templateFromFixture(template.templateId, template.name[locale]),
    [template, locale],
  );

  if (starting) return <PreparingQuestionnaire name={startingName} folderId={folderId} />;

  return (
    <div className="flex h-screen flex-col bg-[#f8f8f8] text-neutral-800">
      <TemplateViewHeader
        title={template?.name[locale] ?? ''}
        onBack={() =>
          void navigate({ to: '/drafts/templates', search: folderId ? { folderId } : {} })
        }
        onUse={() => template && confirmStart.ask(template)}
        busy={!template}
      />
      {template && source ? (
        <TemplatePreview source={source} canEdit={false} />
      ) : (
        <p role="alert" className="p-6 text-sm text-neutral-600">
          {copy.achillesTemplateNotFound}
        </p>
      )}
      <GenerateConfirmDialog {...confirmStart.dialogProps} />
    </div>
  );
}
