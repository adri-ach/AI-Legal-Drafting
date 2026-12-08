import { useMutation } from '@tanstack/react-query';
import { Button } from '@business-control-ui/ui';
import { templatesApi } from '@da/features/templates/api/templates-api';
import type { DocumentTemplate } from '@da/features/templates/types';
import { useFlowCopy } from '../../flow-i18n';
import { TemplateEditorHeader } from './TemplateEditorHeader';
import { TemplateExtraction } from './TemplateExtraction';

/**
 * A document is about to be generated from a template that was just uploaded: waits for the AI
 * extraction (with its retry on failure), then hands over the template with its revision.
 */
export function PendingTemplateExtraction({
  template,
  onBack,
  onReady,
}: {
  template: DocumentTemplate;
  onBack: () => void;
  onReady: (template: DocumentTemplate) => void;
}) {
  const { copy } = useFlowCopy();
  const reload = useMutation({
    mutationFn: async () => {
      const detail = await templatesApi.detail(template.id);
      if (!detail.activeRevisionId) throw new Error(copy.templateUnavailable);
      return detail;
    },
    onSuccess: onReady,
  });
  const importId = template.conversion?.importId;

  return (
    <div className="bg-neutral-75 fixed inset-0 flex flex-col text-neutral-800">
      <TemplateEditorHeader title={template.name} onBack={onBack} extracting />
      {reload.error ? (
        <div className="flex flex-col items-start gap-3 p-6">
          <p role="alert" className="text-error-700 text-sm">
            {reload.error.message}
          </p>
          <Button type="button" variant="outline-dark" onClick={() => reload.mutate()}>
            {copy.extractionRefresh}
          </Button>
        </div>
      ) : importId ? (
        <TemplateExtraction
          templateId={template.id}
          importId={importId}
          onReady={() => reload.mutate()}
        />
      ) : (
        <p role="alert" className="p-6 text-sm text-neutral-700">
          {copy.templateUnavailable}
        </p>
      )}
    </div>
  );
}
