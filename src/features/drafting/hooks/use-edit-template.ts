import { useRef } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { saveGeneratedTemplate } from '../api/save-generated-template';
import { useFlowCopy } from '../flow-i18n';
import { useDraftingStore } from '../store';
import type { Draft } from '../types';

export { serverDocTypeId } from '../api/save-generated-template';

/**
 * "Edit Template" on the draft's Template tab. A library template opens in the template editor
 * straight away; a generated one is first saved to the company library (the shown document as
 * .docx), then the draft previews that saved template and the editor opens on it.
 */
export function useEditTemplate(draftId: string) {
  const { copy } = useFlowCopy();
  const navigate = useNavigate();
  const client = useQueryClient();
  // One id per draft, so retrying a failed upload can't create a second template.
  const requestId = useRef<string | undefined>(undefined);

  const openEditor = (templateId: string, folderId: string | null) =>
    void navigate({
      to: '/drafts/templates/$templateId',
      params: { templateId },
      search: folderId ? { folderId } : {},
    });

  const save = useMutation({
    mutationFn: async ({
      draft,
      exportDocx,
    }: {
      draft: Draft;
      exportDocx: () => Promise<Blob>;
    }) => {
      const generated = draft.generatedTemplate;
      if (!generated) throw new Error('Nothing to save.');
      requestId.current ??= crypto.randomUUID();
      return saveGeneratedTemplate(client, generated, await exportDocx(), requestId.current);
    },
    onSuccess: (template, { draft }) => {
      useDraftingStore
        .getState()
        .linkSourceTemplate(draftId, { id: template.id, name: template.name });
      openEditor(template.id, draft.folderId);
    },
  });

  const edit = (draft: Draft, exportDocx: () => Promise<Blob>) => {
    if (draft.generatedTemplate) {
      save.mutate({ draft, exportDocx });
      return;
    }
    if (draft.sourceTemplate) openEditor(draft.sourceTemplate.id, draft.folderId);
  };

  return {
    edit,
    editing: save.isPending,
    error: save.isError ? copy.saveTemplateToLibraryFailed : undefined,
  };
}
