import { useQueries } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { StatusPill } from '@business-control-ui/ui';
import { fetchDocumentDetail } from '../api/document-view-api';
import { useDocumentActions } from '../context';
import { useDocumentDetail } from '../hooks/use-document-detail';
import { SIGN_STATUS, STAMP_STATUS } from '../lib/sign-stamp-utils';
import type { Document, DocumentContext } from '../types/document';
import { DocumentStatusCell } from './DocumentStatusCell';

export type TaskDocumentAction = 'esign' | 'estamp';

export interface TaskDocumentStatusTarget {
  documentId: string;
  context: DocumentContext;
}

interface TaskDocumentStatusBadgeProps extends TaskDocumentStatusTarget {
  action: TaskDocumentAction;
}

interface TaskDocumentStatusSummaryProps {
  action: TaskDocumentAction;
  documents: TaskDocumentStatusTarget[];
}

type ActionState = 'idle' | 'progress' | 'complete' | 'error';

function getActionState(document: Document, action: TaskDocumentAction): ActionState {
  if (action === 'esign') {
    if (document.sign_status === SIGN_STATUS.SIGNED) return 'complete';
    if (document.sign_status === SIGN_STATUS.REJECTED) return 'error';
    if (
      document.sign_status === SIGN_STATUS.IN_PROGRESS_SEND_DOCUMENT ||
      document.sign_status === SIGN_STATUS.IN_PROGRESS_SIGNING
    ) {
      return 'progress';
    }
    return 'idle';
  }

  if (document.stamp_status === STAMP_STATUS.STAMPED) return 'complete';
  if (document.stamp_status === STAMP_STATUS.REJECTED) return 'error';
  if (document.stamp_status === STAMP_STATUS.IN_PROGRESS) return 'progress';
  return 'idle';
}

export function TaskDocumentStatusBadge({
  documentId,
  context,
  action,
}: TaskDocumentStatusBadgeProps) {
  const { data: document } = useDocumentDetail(documentId, true, context);

  if (!document) return null;

  return <DocumentStatusCell document={document} action={action} showIdle fallback={null} />;
}

export function TaskDocumentStatusSummary({ action, documents }: TaskDocumentStatusSummaryProps) {
  const { t } = useTranslation();
  const { documentApi, queryKeys } = useDocumentActions();
  const details = useQueries({
    queries: documents.map(({ documentId, context }) => ({
      queryKey: queryKeys.documentDetail(documentId, context),
      queryFn: () => fetchDocumentDetail(documentApi, documentId, context),
      enabled: context.document_type !== 'workspace' || !!context.workspace_id,
    })),
  });
  const loadedDocuments = details.flatMap((detail) => (detail.data ? [detail.data] : []));
  const states = loadedDocuments.map((document) => getActionState(document, action));
  const completed = states.filter((state) => state === 'complete').length;
  const allLoaded = loadedDocuments.length === documents.length;
  const variant = states.includes('error')
    ? 'error'
    : states.includes('progress')
      ? 'warning'
      : allLoaded && completed === documents.length && documents.length > 0
        ? 'success'
        : 'neutral';
  const typeLabel = t(
    action === 'esign'
      ? 'documentRepository.legacy.esign.title'
      : 'documentRepository.legacy.estamp.title',
  );

  return (
    <span className="flex shrink-0 items-center gap-1.5">
      <StatusPill variant="neutral" label={typeLabel} />
      {allLoaded && documents.length > 0 ? (
        <StatusPill
          variant={variant}
          label={t(
            action === 'esign'
              ? 'documentRepository.legacy.status.signedProgress'
              : 'documentRepository.legacy.status.stampedProgress',
            { completed, total: documents.length },
          )}
        />
      ) : null}
    </span>
  );
}
