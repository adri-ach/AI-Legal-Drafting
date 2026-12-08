import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { useDocumentActions } from '../context';
import { fetchDocumentView } from '../api/document-view-api';
import type { DocumentContext } from '../types/document';

/**
 * Fetches a document's bytes as a blob and exposes an object URL. `context`
 * must be supplied by the caller — this hook has no notion of routing.
 */
export function useDocumentView(
  documentId: string | undefined,
  enabled: boolean,
  context: DocumentContext,
) {
  const { documentApi, queryKeys } = useDocumentActions();
  const isWorkspaceMode = context.document_type === 'workspace';
  const [objectUrl, setObjectUrl] = useState<string | null>(null);

  const { data, isLoading, error } = useQuery({
    queryKey: queryKeys.documentView(documentId ?? '', context),
    queryFn: () => fetchDocumentView(documentApi, documentId!, context),
    enabled: enabled && !!documentId && (!isWorkspaceMode || !!context.workspace_id),
    staleTime: 5 * 60 * 1000,
    gcTime: 2 * 60 * 1000,
  });

  useEffect(() => {
    if (data) {
      const url = URL.createObjectURL(data);
      setObjectUrl(url);
      return () => {
        URL.revokeObjectURL(url);
      };
    }
    setObjectUrl(null);
    return undefined;
  }, [data]);

  return {
    objectUrl,
    blob: data ?? null,
    isLoading,
    error: error instanceof Error ? error : null,
  };
}
