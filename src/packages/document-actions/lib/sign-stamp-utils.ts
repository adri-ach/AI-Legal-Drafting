import type { Document } from '../types/document';

/**
 * Shared sign/stamp status constants used by both legacy (LegacyDocument)
 * and unified (Document) document types.
 */
export const STAMP_STATUS = {
  IN_PROGRESS: 'IN_PROGRESS',
  STAMPED: 'STAMPED',
  NOT_STAMPED: 'NOT_STAMPED',
  REJECTED: 'REJECTED',
} as const;

export const SIGN_STATUS = {
  IN_PROGRESS_SEND_DOCUMENT: 'IN_PROGRESS_SEND_DOCUMENT',
  IN_PROGRESS_SIGNING: 'IN_PROGRESS_SIGNING',
  SIGNED: 'SIGNED',
  NOT_SIGNED: 'NOT_SIGNED',
  REJECTED: 'REJECTED',
} as const;

function isPdfDocument(doc: Document): boolean {
  return (
    !doc.is_folder &&
    (doc.mime_type === 'application/pdf' || doc.file_extension === 'pdf') &&
    doc.upload_type === 'file'
  );
}

/** Document can use e-Sign (not a folder, is PDF, neither stamping nor signing in progress). */
export function isEligibleForESign(doc: Document): boolean {
  return (
    isPdfDocument(doc) &&
    doc.stamp_status !== STAMP_STATUS.IN_PROGRESS &&
    doc.sign_status !== SIGN_STATUS.IN_PROGRESS_SEND_DOCUMENT &&
    doc.sign_status !== SIGN_STATUS.IN_PROGRESS_SIGNING
  );
}

/** Document can use e-Meterai (not a folder, is PDF, stamping not in progress). */
export function isEligibleForEMeterai(doc: Document): boolean {
  return isPdfDocument(doc) && doc.stamp_status !== STAMP_STATUS.IN_PROGRESS;
}

/** Document is mid-stamping; destructive/edit actions must be blocked. */
export function isStampInProgress(doc: Document): boolean {
  return doc.stamp_status === STAMP_STATUS.IN_PROGRESS;
}

/** Document is mid-signing; destructive/edit actions must be blocked. */
export function isSignInProgress(doc: Document): boolean {
  return (
    doc.sign_status === SIGN_STATUS.IN_PROGRESS_SEND_DOCUMENT ||
    doc.sign_status === SIGN_STATUS.IN_PROGRESS_SIGNING
  );
}

/** Document signing is in progress and can be canceled. */
export function isCancelableSign(doc: Document): boolean {
  return doc.sign_status === SIGN_STATUS.IN_PROGRESS_SEND_DOCUMENT;
}

/**
 * Document was sent for signing (status IN_PROGRESS_SEND_DOCUMENT) and has the
 * persisted order detail needed to resume the OTP flow. SYSTEM orders are
 * excluded because they have no user OTP step to resume.
 */
export function isResumableESign(doc: Document): boolean {
  if (doc.sign_status !== SIGN_STATUS.IN_PROGRESS_SEND_DOCUMENT) return false;
  const detail = doc.sign_detail;
  if (!detail) return false;
  if (detail.orderType === 'SYSTEM') return false;
  return typeof detail.orderId === 'string' && typeof detail.requestId === 'string';
}
