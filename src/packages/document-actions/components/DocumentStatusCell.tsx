import type { ReactNode } from 'react';
import type { TFunction } from 'i18next';
import { useTranslation } from 'react-i18next';
import { StatusPill, StatusPillWithTooltip } from '@business-control-ui/ui';
import type { Document } from '../types/document';
import { SIGN_STATUS, STAMP_STATUS } from '../lib/sign-stamp-utils';

/** Only PDFs uploaded as files can carry an e-Sign / e-Meterai status. */
function isPdfDocument(doc: Document): boolean {
  return (
    !doc.is_folder &&
    (doc.mime_type === 'application/pdf' || doc.file_extension === 'pdf') &&
    doc.upload_type === 'file'
  );
}

function stampPillOf(doc: Document, t: TFunction, showIdle = false): ReactNode {
  if (!isPdfDocument(doc)) return null;

  if (showIdle && doc.stamp_status === STAMP_STATUS.NOT_STAMPED) {
    return (
      <StatusPill variant="neutral" label={t('documentRepository.legacy.status.notStamped')} />
    );
  }
  if (doc.stamp_status === STAMP_STATUS.IN_PROGRESS) {
    return (
      <StatusPill
        variant="warning"
        label={t('documentRepository.legacy.status.stampingInProgress')}
      />
    );
  }
  if (doc.stamp_status === STAMP_STATUS.STAMPED) {
    return <StatusPill variant="success" label={t('documentRepository.legacy.status.stamped')} />;
  }
  if (doc.stamp_status !== STAMP_STATUS.REJECTED) return null;

  const label = t('documentRepository.legacy.status.stampingFailed');
  const errorMsg = (doc.stamp_detail as { error?: string } | null)?.error ?? '';
  return errorMsg ? (
    <StatusPillWithTooltip variant="error" label={label} tooltip={errorMsg} />
  ) : (
    <StatusPill variant="error" label={label} />
  );
}

function signPillOf(doc: Document, t: TFunction, showIdle = false): ReactNode {
  if (!isPdfDocument(doc)) return null;

  if (showIdle && doc.sign_status === SIGN_STATUS.NOT_SIGNED) {
    return <StatusPill variant="neutral" label={t('documentRepository.legacy.status.notSigned')} />;
  }
  if (
    doc.sign_status === SIGN_STATUS.IN_PROGRESS_SIGNING ||
    doc.sign_status === SIGN_STATUS.IN_PROGRESS_SEND_DOCUMENT
  ) {
    return (
      <StatusPill
        variant="warning"
        label={t('documentRepository.legacy.status.signingInProgress')}
      />
    );
  }

  if (doc.sign_status === SIGN_STATUS.SIGNED) {
    const signers = doc.signer_emails ?? [];
    const totalSignatures = signers.reduce((sum, s) => sum + s.signature_count, 0);
    const label =
      totalSignatures > 0
        ? t('documentRepository.legacy.status.signedCount', { count: totalSignatures })
        : t('documentRepository.legacy.status.signed');
    const tooltip = signers.length
      ? `${t('documentRepository.legacy.status.signedBy')}:\n${signers
          .map((s) => `${s.email} (${s.signature_count})`)
          .join('\n')}`
      : '';
    return tooltip ? (
      <StatusPillWithTooltip variant="success" label={label} tooltip={tooltip} />
    ) : (
      <StatusPill variant="success" label={label} />
    );
  }

  if (doc.sign_status !== SIGN_STATUS.REJECTED) return null;

  const label = t('documentRepository.legacy.status.signingFailed');
  const errorMsg = (doc.sign_detail as { error?: string } | null)?.error ?? '';
  return errorMsg ? (
    <StatusPillWithTooltip variant="error" label={label} tooltip={errorMsg} />
  ) : (
    <StatusPill variant="error" label={label} />
  );
}

export interface DocumentStatusCellProps {
  document: Document;
  /** Rendered before the e-Meterai / e-Sign pills — document-repository puts its legal status here. */
  leading?: ReactNode;
  /** Shown when there is nothing to display at all. */
  fallback?: ReactNode;
  action?: 'esign' | 'estamp';
  showIdle?: boolean;
}

/**
 * The Status column shared by every document table: e-Meterai and e-Sign pills for the document,
 * optionally preceded by a host-owned pill, falling back to a dash when the document has neither.
 */
export function DocumentStatusCell({
  document,
  leading,
  fallback = <span className="text-[13px] leading-5 text-neutral-900">-</span>,
  action,
  showIdle = false,
}: DocumentStatusCellProps) {
  const { t } = useTranslation();
  const stampPill = action === 'esign' ? null : stampPillOf(document, t, showIdle);
  const signPill = action === 'estamp' ? null : signPillOf(document, t, showIdle);

  if (!leading && !stampPill && !signPill) return <>{fallback}</>;

  return (
    <div className="flex flex-wrap items-center gap-1 py-1.5">
      {leading}
      {stampPill}
      {signPill}
    </div>
  );
}
