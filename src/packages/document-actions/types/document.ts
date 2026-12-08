// ============================================================================
// Canonical document DTO — the shape returned by every business-control-api
// document endpoint (list, tree, detail, view). Owned here because the
// package's own hooks (useDocumentView / useDocumentDetail) return it, and
// both document-repository and expert-portal consume the same wire shape.
// ============================================================================

/** Lightweight user reference embedded in audit fields. */
export interface UserRef {
  id: number;
  email: string;
  name: string;
}

/** A single document version (nested inside Document as current_version). */
export interface DocumentVersion {
  id: string;
  document_id: string;
  version_number: number;
  oss_version_id?: string | null;
  file_name: string | null;
  file_size: number | null;
  checksum?: string | null;
  uploaded_by_id?: number | null;
  uploaded_by?: UserRef | null;
  uploaded_at?: string | null;
  deleted_by_id?: number | null;
  deleted_by?: UserRef | null;
  created_at?: string;
  updated_at?: string;
  deleted_at?: string | null;
}

/**
 * Persisted on a Document once /esign/send has succeeded. Used to resume an
 * in-progress signing flow (e.g. re-request OTP) without re-uploading.
 */
export interface DocumentSignDetail {
  orderId: string;
  requestId: string;
  orderType: 'SYSTEM' | string;
  [key: string]: unknown;
}

export interface DocumentSigner {
  email: string;
  signature_count: number;
}

/**
 * Unified document entity returned by all document endpoints.
 * The backend now returns the same entity shape from list, tree, and detail APIs.
 * All fields use snake_case to match the API response directly (no normalization needed).
 */
export interface Document {
  id: string;
  name: string;
  document_type: 'legal' | 'workspace' | 'general';
  parent_id?: string | null;
  path: string;
  level: number;
  is_folder: boolean;
  children_count: number;
  workspace_id?: string | null;
  company_id?: number | null;

  // File metadata
  file_extension?: string | null;
  mime_type?: string | null;
  file_name?: string | null;
  file_size?: string | null;
  storage_key?: string | null;
  storage_bucket?: string | null;

  // Upload/link
  upload_type?: 'file' | 'link' | 'form' | null;
  link_url?: string | null;
  form_values?: Record<string, unknown> | null;

  // E-Sign / E-Stamp status
  sign_status?:
    | 'NOT_SIGNED'
    | 'IN_PROGRESS_SEND_DOCUMENT'
    | 'IN_PROGRESS_SIGNING'
    | 'SIGNED'
    | 'REJECTED'
    | null;
  stamp_status?: 'NOT_STAMPED' | 'IN_PROGRESS' | 'STAMPED' | 'REJECTED' | null;
  sign_detail?: DocumentSignDetail | null;
  stamp_detail?: Record<string, unknown> | null;
  signer_emails?: DocumentSigner[] | null;

  // Legal metadata
  legal_status: 'not_provided' | 'added' | 'to_be_review' | 'reviewed_by_me' | 'final' | null;
  issued_by?: string | null;
  issued_date?: string | null;
  expiry_date?: string | null;

  // Compliance linkage (set on documents/folders that belong to a compliance catalog scope)
  compliance_catalog_id?: string | null;

  // Human alias tag; when set, the document (and its ancestor folders) are locked from rename/move/remove.
  document_identifier?: string | null;

  // Folder-only flag: true when any descendant carries a document_identifier.
  has_identified_descendant?: boolean;

  // Version
  version_count: number;
  current_version_id?: string | null;
  current_version?: DocumentVersion | null;

  // Audit
  created_by_id?: number | null;
  created_by?: UserRef | null;
  updated_by?: UserRef | null;
  deleted_by?: UserRef | null;
  created_at?: string;
  updated_at?: string;
  deleted_at?: string | null;

  // Sharing (added via Object.assign on tree/list endpoints)
  is_shared?: boolean;

  /**
   * Whether the caller's own company uploaded the file. Only emitted for `expert_assistance`
   * lists — the one category where a document can be uploaded into another company's folder,
   * making `company_id` useless as an ownership signal. Absent elsewhere.
   */
  deletable?: boolean;
}

/**
 * API document type (maps from URL: internal->legal, third_party->workspace, my-documents->general).
 * `expert_assistance` is a fourth, URL-invisible category used only for project supporting documents.
 */
export type ApiDocumentType = 'legal' | 'workspace' | 'general' | 'expert_assistance';

/** Context derived from URL query params */
export interface DocumentContext {
  document_type: ApiDocumentType;
  workspace_id?: string;
}
