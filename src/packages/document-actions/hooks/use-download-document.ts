import { useMutation } from '@tanstack/react-query';
import { useDocumentActions } from '../context';
import { downloadDocument } from '../api/document-view-api';
import type { DocumentContext } from '../types/document';

export function useDownloadDocument() {
  const { documentApi } = useDocumentActions();
  return useMutation<
    void,
    Error,
    { documentId: string; context: DocumentContext; documentName: string }
  >({
    mutationFn: ({ documentId, context, documentName }) =>
      downloadDocument(documentApi, documentId, context, documentName),
  });
}
