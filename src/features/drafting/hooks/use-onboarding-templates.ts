import { useQueries, useQuery } from '@tanstack/react-query';
import { templatesApi } from '@da/features/templates/api/templates-api';
import { templateKeys } from '@da/lib/query-keys';
import { fromAutomationTemplate } from '../onboarding';

// One page covers a company library; the onboarding filters it client-side.
const PAGE_SIZE = 50;
const FILTER = { approved: true, sort: 'name_asc' } as const;

/**
 * The onboarding's templates, read through document-automation's own template list (same API
 * and query keys as its TemplateManagerPage). As there, a template only counts as ready once its
 * active revision loads; until then it is left out. `enabled: false` is the `templates=none`
 * first-time preview, which skips the library.
 */
export function useOnboardingTemplates(enabled: boolean) {
  const list = useQuery({
    queryKey: templateKeys.list(1, PAGE_SIZE, '', FILTER.approved, '', FILTER.sort),
    queryFn: () => templatesApi.list(1, PAGE_SIZE, FILTER),
    enabled,
  });
  const items = list.data?.items ?? [];
  const revisions = useQueries({
    queries: items.map((template) => ({
      queryKey: templateKeys.revision(template.id, template.activeRevisionId ?? 'none'),
      queryFn: () => templatesApi.revision(template.id, template.activeRevisionId!),
      enabled: Boolean(template.activeRevisionId),
      retry: false,
      staleTime: 30_000,
    })),
  });

  const ready = items.filter(
    (template, index) =>
      template.activeRevisionId && revisions[index]?.data?.id === template.activeRevisionId,
  );
  const checking = revisions.some(
    (revision) => revision.isPending && revision.fetchStatus !== 'idle',
  );
  return {
    templates: ready.map(fromAutomationTemplate),
    isLoading: enabled && (list.isPending || checking),
    isError: enabled && list.isError,
    retry: () => void list.refetch(),
  };
}
