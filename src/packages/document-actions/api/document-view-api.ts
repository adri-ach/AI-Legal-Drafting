import type { HttpClient } from '../context';
import type { Document, DocumentContext } from '../types/document';

function buildContextParams(context: DocumentContext): URLSearchParams {
  const params = new URLSearchParams();
  params.set('document_type', context.document_type);
  if (context.document_type === 'workspace' && context.workspace_id) {
    params.set('workspace_id', context.workspace_id);
  }
  return params;
}

export async function fetchDocumentView(
  client: HttpClient,
  documentId: string,
  context: DocumentContext,
): Promise<Blob> {
  const params = buildContextParams(context);
  return client.fetchBlob(
    `/api/documents/${encodeURIComponent(documentId)}/view?${params.toString()}`,
  );
}

export async function fetchDocumentDetail(
  client: HttpClient,
  documentId: string,
  context: DocumentContext,
): Promise<Document> {
  const params = buildContextParams(context);
  return client.fetch<Document>(
    `/api/documents/${encodeURIComponent(documentId)}?${params.toString()}`,
  );
}

export async function downloadDocument(
  client: HttpClient,
  documentId: string,
  context: DocumentContext,
  documentName: string,
): Promise<void> {
  const blob = await fetchDocumentView(client, documentId, context);
  const url = URL.createObjectURL(blob);
  const a = window.document.createElement('a');
  a.href = url;
  a.download = documentName;
  a.click();
  URL.revokeObjectURL(url);
}
