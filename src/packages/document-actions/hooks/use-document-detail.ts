import { useQuery } from '@tanstack/react-query';
import { useDocumentActions } from '../context';
import { fetchDocumentDetail } from '../api/document-view-api';
import type { DocumentContext } from '../types/document';

/**
 * Fetches document detail. `context` must be supplied by the caller — this
 * hook has no notion of routing.
 */
export function useDocumentDetail(
  documentId: string | undefined,
  enabled: boolean,
  context: DocumentContext,
) {
  const { documentApi, queryKeys } = useDocumentActions();
  const isWorkspaceMode = context.document_type === 'workspace';

  return useQuery({
    queryKey: queryKeys.documentDetail(documentId ?? '', context),
    queryFn: () => fetchDocumentDetail(documentApi, documentId!, context),
    enabled: enabled && !!documentId && (!isWorkspaceMode || !!context.workspace_id),
  });
}
