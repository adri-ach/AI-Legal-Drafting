import type { DocumentContext } from '../types/document';

export interface DocumentUrlState {
  documentId: string;
  action: 'esign' | 'estamp' | null;
  step?: string;
  context: DocumentContext;
  guided?: boolean;
  uploadOrigin?: boolean;
  legacy?: boolean;
}

const NAVIGATION_KEYS = [
  'document_id',
  'action',
  'step',
  'document_context',
  'document_source',
  'guided',
  'upload_origin',
] as const;

export function readDocumentUrl(url: URL): DocumentUrlState | null {
  const documentId = url.searchParams.get('document_id');
  if (!documentId) return null;
  const action = url.searchParams.get('action');
  const type = url.searchParams.get('document_context') ?? url.searchParams.get('document_type');
  return {
    documentId,
    action: action === 'esign' || action === 'estamp' ? action : null,
    step: url.searchParams.get('step') ?? undefined,
    context: {
      document_type:
        type === 'workspace' || type === 'third_party'
          ? 'workspace'
          : type === 'legal' || type === 'internal'
            ? 'legal'
            : type === 'expert_assistance'
              ? 'expert_assistance'
              : 'general',
      workspace_id: url.searchParams.get('workspace_id') ?? undefined,
    },
    guided: url.searchParams.get('guided') === '1',
    uploadOrigin: url.searchParams.get('upload_origin') === '1',
    legacy: url.searchParams.get('document_source') === 'legacy',
  };
}

export function writeDocumentUrl(url: URL, state: DocumentUrlState | null): URL {
  const next = new URL(url);
  NAVIGATION_KEYS.forEach((key) => next.searchParams.delete(key));
  if (!state) return next;
  next.searchParams.set('document_id', state.documentId);
  next.searchParams.set('document_context', state.context.document_type);
  if (state.context.workspace_id) next.searchParams.set('workspace_id', state.context.workspace_id);
  else next.searchParams.delete('workspace_id');
  if (
    !state.legacy &&
    next.pathname === '/document-repository' &&
    next.searchParams.get('document_type') !== 'projects'
  ) {
    next.searchParams.set(
      'document_type',
      state.context.document_type === 'workspace'
        ? 'third_party'
        : state.context.document_type === 'legal'
          ? 'internal'
          : 'my-documents',
    );
    next.searchParams.delete('section');
  }
  if (state.action) {
    next.searchParams.set('action', state.action);
    if (state.step) next.searchParams.set('step', state.step);
  }
  if (state.guided) next.searchParams.set('guided', '1');
  if (state.uploadOrigin) next.searchParams.set('upload_origin', '1');
  if (state.legacy) next.searchParams.set('document_source', 'legacy');
  return next;
}

export function readDocumentStep(
  url: URL,
  documentId: string | null | undefined,
  action: 'esign',
  fallback: 'details' | 'place',
): 'details' | 'place';
export function readDocumentStep(
  url: URL,
  documentId: string | null | undefined,
  action: 'estamp',
  fallback: 'details' | 'place' | 'save' | 'sign',
): 'details' | 'place' | 'save' | 'sign';
export function readDocumentStep(
  url: URL,
  documentId: string | null | undefined,
  action: 'esign' | 'estamp',
  fallback: 'details' | 'place' | 'save' | 'sign',
): 'details' | 'place' | 'save' | 'sign' {
  const state = readDocumentUrl(url);
  if (!state || state.documentId !== documentId || state.action !== action) return fallback;
  if (state.step === 'otp' || state.step === 'processing') return 'place';
  if (state.step === 'details' || state.step === 'place') return state.step;
  if (action === 'estamp' && (state.step === 'save' || state.step === 'sign')) return state.step;
  return fallback;
}
