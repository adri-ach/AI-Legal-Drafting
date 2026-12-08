import { useMutation, useQueryClient } from '@tanstack/react-query';
import { downloadBlob } from '@da/features/drafting/api/docx-api';
import { templatesApi } from '@da/features/templates/api/templates-api';
import { ApiError } from '@da/lib/api-client';
import { templateKeys } from '@da/lib/query-keys';
import type { OnboardingTemplate } from '../onboarding';

export type DownloadFailure = 'unavailable' | 'stale' | 'failed';

/** Maps a download error the way document-automation's template list does. */
export function downloadFailure(error: unknown): DownloadFailure {
  if (error instanceof ApiError && (error.status === 403 || error.status === 404))
    return 'unavailable';
  if (error instanceof ApiError && error.status === 409) return 'stale';
  return 'failed';
}

/**
 * Rename, delete and download for an onboarding template card, through document-automation's
 * template API. Rename and delete refresh every template list (shared `templateKeys`).
 */
export function useTemplateActions() {
  const queryClient = useQueryClient();
  const refresh = () => queryClient.invalidateQueries({ queryKey: templateKeys.all });

  const rename = useMutation({
    mutationFn: ({ id, name }: { id: string; name: string }) =>
      templatesApi.rename(id, name.trim()),
    onSuccess: refresh,
  });
  const remove = useMutation({
    mutationFn: (id: string) => templatesApi.remove(id),
    onSuccess: refresh,
  });
  const download = useMutation({
    mutationFn: (template: OnboardingTemplate) =>
      templatesApi.revisionFile(template.id, template.activeRevisionId!),
    onSuccess: ({ blob, filename }) => downloadBlob(blob, filename),
  });
  return { rename, remove, download };
}
