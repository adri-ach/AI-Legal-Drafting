import { useState } from 'react';
import { readDocumentUrl } from '../lib/document-url-state';
import { useDocumentDetail } from '../hooks/use-document-detail';
import { DocumentPreviewModal } from './DocumentPreviewModal';

export function DocumentUrlPreview() {
  const [state, setState] = useState(() => {
    const url = new URL(window.location.href);
    if (
      url.pathname === '/document-repository' &&
      url.searchParams.get('document_type') !== 'projects'
    )
      return null;
    return readDocumentUrl(url);
  });
  const { data: document } = useDocumentDetail(
    state?.documentId,
    !!state && !state.legacy,
    state?.context ?? { document_type: 'general' },
  );
  if (!state || state.legacy || !document || document.is_folder) return null;
  return (
    <DocumentPreviewModal
      open
      allowWordPreview
      documentId={document.id}
      documentName={document.file_name ?? document.name}
      document={document}
      context={state.context}
      action={state.action}
      guidedEstamp={state.guided}
      onOpenChange={(open) => {
        if (!open) setState(null);
      }}
      onActionChange={(action) =>
        setState((current) => (current ? { ...current, action } : current))
      }
    />
  );
}
