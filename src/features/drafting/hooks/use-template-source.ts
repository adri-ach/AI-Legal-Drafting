import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { templatesApi } from '@da/features/templates/api/templates-api';
import { templateKeys } from '@da/lib/query-keys';

const QUERY_OPTIONS = { refetchOnMount: 'always', refetchOnWindowFocus: false } as const;

/**
 * A document-automation template's detail, .docx and revision fields. The file and fields wait
 * until the template has an active revision (i.e. extraction finished). `revisionId` pins the
 * fields to a given revision — a draft's preview lists the fields it was made from — and
 * otherwise the active revision's are used. The file is always the template's current one.
 */
export function useTemplateSource(templateId: string, revisionId?: string) {
  const template = useQuery({
    queryKey: [...templateKeys.all, 'detail', templateId],
    queryFn: () => templatesApi.detail(templateId),
    ...QUERY_OPTIONS,
  });
  const activeRevisionId = template.data?.activeRevisionId;
  const ready = Boolean(activeRevisionId);
  const fieldsRevisionId = revisionId ?? activeRevisionId;
  const file = useQuery({
    queryKey: [...templateKeys.all, 'file', templateId],
    queryFn: () => templatesApi.loadFile(templateId),
    enabled: ready,
    staleTime: Infinity,
    ...QUERY_OPTIONS,
  });
  const revision = useQuery({
    queryKey: templateKeys.revision(templateId, fieldsRevisionId ?? 'none'),
    queryFn: () => templatesApi.revision(templateId, fieldsRevisionId!),
    enabled: ready && Boolean(fieldsRevisionId),
    ...QUERY_OPTIONS,
  });
  return {
    template,
    file,
    revision,
    ready,
    error: template.error ?? file.error ?? revision.error,
  };
}

/**
 * SuperDoc mounts off-screen measuring nodes on <body>, which made a full-height workspace's
 * page scroll past it into blank space. Only the document and side panels should scroll.
 */
export function useLockPageScroll() {
  useEffect(() => {
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = 'hidden';
    return () => {
      root.style.overflow = previous;
    };
  }, []);
}
