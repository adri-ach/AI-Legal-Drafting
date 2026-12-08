import { createContext, useContext, type ReactNode } from 'react';
import type { QueryKey } from '@tanstack/react-query';
import type { Document, DocumentContext } from './types/document';
import type { DocEsignSignerPosition } from './api/document-esign-stamp-api';
import { DocumentUrlPreview } from './components/DocumentUrlPreview';

/**
 * Minimal shape of document-repository's deprecated `LegacyDocument`. Kept
 * structural (not imported) so the package never depends on the deprecated
 * `features/legacy-documents` module — document-repository's real
 * `LegacyDocument` satisfies this shape as-is.
 */
export interface LegacyDocumentLike {
  id: number;
  filename: string;
  signStatus: string;
  stampStatus: string;
}

/** Structural subset both apps' api clients already satisfy. */
export interface HttpClient {
  fetch<T>(path: string, init?: RequestInit): Promise<T>;
  fetchVoid(path: string, init?: RequestInit): Promise<void>;
  fetchBlob(path: string, init?: RequestInit): Promise<Blob>;
}

export type ActionStatus = 'SUCCESS' | 'FAIL';

export interface DocumentActionsAnalytics {
  funnelAction?(
    product: 'esign' | 'estamp' | 'document',
    label: string,
    properties?: { status?: ActionStatus; step?: string },
  ): void;
  flowEntry?(
    product: 'esign' | 'estamp',
    entryPoint: 'doc_preview_panel' | 'doc_list_action',
  ): void;
  setupAction?(label: 'manage_billing_info' | 'manage_npwp' | 'top_up' | 'setup_kyc'): void;
  openDocument(status: ActionStatus, error?: unknown): void;
  downloadDocument(status: ActionStatus, error?: unknown): void;
  sendEsign(status: ActionStatus, error?: unknown): void;
  requestSignOtp(status: ActionStatus, error?: unknown): void;
  confirmSignature(status: ActionStatus, error?: unknown): void;
  cancelEsign(status: ActionStatus, error?: unknown): void;
  confirmStamp(status: ActionStatus, error?: unknown): void;
}

/** Deprecated document-repository-only signing backend. Absent in expert-portal. */
export interface LegacySigningApi {
  isEligibleForESign(doc: LegacyDocumentLike): boolean;
  isEligibleForEMeterai(doc: LegacyDocumentLike): boolean;
  fetchPreview(documentId: number): Promise<Blob>;
  previewQueryKey(documentId: number): QueryKey;
  download(documentId: number, filename: string): Promise<void>;
  sendDocument(args: {
    documentId: number;
    signers: DocEsignSignerPosition[];
    documentPassword?: string;
  }): Promise<{ orderId: string; requestId: string; orderType: string }>;
  requestOtp(orderId: string): Promise<{ orderIdBulk: string; token: string }>;
  sign(args: {
    documentId: number;
    requestId: string;
    orderIdBulk: string;
    token: string;
    otpCode: string;
  }): Promise<void>;
  cancel(documentId: number): Promise<void>;
  submitStamp(args: {
    documentId: number;
    documentPassword?: string;
    documentType: string;
    documentNumber: string;
    documentDate: string;
    identityType: string;
    identityNumber: string;
    identityName: string;
    location: string;
    documentName: string;
    pageDetails: {
      visLLX: number;
      visLLY: number;
      visURX: number;
      visURY: number;
      visSignaturePage: number;
    }[];
  }): Promise<void>;
}

export interface DocumentActionsConfig {
  /** business-control-api. DR: `apiClient`. EP: `docApiClient`. */
  documentApi: HttpClient;

  /** Base URLs of the standalone services the signing flow reads from. */
  integrations: {
    ekycApi: string;
    esignApi: string;
    stampApi: string;
    globalSettingsApi: string;
    subscriptionApi: string;
  };

  /** "Buy credits" target for the quota sidebars. */
  topUpUrl: string;

  /** "Manage NPWP" target in global settings. */
  manageNpwpUrl: string;

  /** Live identity — drives the pricing-model/quota lookup. */
  actor: {
    userId: number | null;
    companyId: number | string | null;
    email?: string;
    company?: {
      npwp?: string | null;
      npwp16?: string | null;
      nitku?: string | null;
      name?: string;
    } | null;
  };

  refreshActor?: () => Promise<DocumentActionsConfig['actor']>;
  refreshPaymentContext?: (companyId: string | number) => Promise<void>;

  features: {
    eMeterai: boolean;
  };

  toast: {
    success(title: string, description?: string): void;
    error(title: string, description?: string): void;
  };

  /** MUST return the host's own key for these bytes, or its caches go stale. */
  queryKeys: {
    documentView(documentId: string, context: DocumentContext): QueryKey;
    documentDetail(documentId: string, context: DocumentContext): QueryKey;
  };

  /** Fired after every successful sign / stamp / cancel. The host invalidates its own lists. */
  onActionSettled(args: {
    documentId: string;
    context: DocumentContext;
    quota: 'sign' | 'stamp' | 'none';
    source: 'document' | 'upload' | 'legacy';
  }): void;

  loading?: { show(text?: string): void; hide(): void };
  analytics?: DocumentActionsAnalytics;
  /** Default: `error instanceof Error ? error.message : String(error)`. */
  formatError?(error: unknown): string;
  legacyApi?: LegacySigningApi;

  /** Guided e-Meterai step 4 ("Save Document"). Omit to finish right after stamp/sign.
   *  `destinationId` is a folder id, or `null` for the My Documents root. */
  saveDestination?: {
    field(args: { value: string | null; onChange(id: string | null): void }): ReactNode;
    save(args: {
      documentId: string;
      context: DocumentContext;
      destinationId: string | null;
    }): Promise<void>;
  };

  /** Starts a new document from the one being previewed ("Generate new document" in the Edit
   *  menu). When omitted, the menu item is shown disabled. */
  onGenerateNewDocument?(args: {
    documentId: string;
    documentName: string;
    context: DocumentContext;
  }): void;

  /** Host-owned UI that carries host-only dependencies (routing, partners, upload). */
  slots?: {
    moveAction?(args: {
      documentId: string;
      documentName: string;
      context: DocumentContext;
    }): ReactNode;
    wordPreview?(args: {
      documentId: string;
      documentName: string;
      document: Document;
      context: DocumentContext;
      file: Blob;
      setCloseGuard(guard: (() => Promise<boolean>) | null): void;
      /** 'preview' is the read-only view; 'edit' is the full editor. */
      mode: 'preview' | 'edit';
      onCapabilities(capabilities: { canEdit: boolean }): void;
    }): ReactNode;
    shareAction?(args: {
      documentId: string;
      documentName: string;
      context: DocumentContext;
      /** Rendered over the dark lightbox preview: use the high-emphasis style. */
      lightbox?: boolean;
    }): ReactNode;
    kycWarning?(args: { message: string; linkText: string }): ReactNode;
    /** "Complete KYC" call to action: a single link element to the host's eKYC page
     *  (same target as `kycWarning`). It is rendered `asChild` of a package Button,
     *  which supplies the styling. */
    kycAction?(args: { label: string }): ReactNode;
    otpRemovalBanner?(args: { documentId?: string; source?: 'document' | 'legacy' }): ReactNode;
    /** Resolves eligibility and calls onContinue when the post-OTP offer is finished or skipped. */
    otpRemovalDialog?(args: { onContinue(): void }): ReactNode;
    uploadSlot?(args: {
      onUploaded(result: { id: string; filename: string; file: File }): void;
      onCleared(): void;
      /** `inline` (default) is the compact sidebar field; `dropzone` fills the
       *  preview area as a click-or-drop target before anything is uploaded;
       *  `add-more` is a link button for appending files to an existing list. */
      variant?: 'inline' | 'dropzone' | 'add-more';
      title?: string;
      /** Accept several files at once. They upload together and the successful
       *  ones arrive here in one call (instead of `onUploaded` per file). */
      onUploadedMany?(results: { id: string; filename: string; file: File }[]): void;
    }): ReactNode;
  };
}

const DocumentActionsContext = createContext<DocumentActionsConfig | null>(null);

export function DocumentActionsProvider({
  config,
  children,
}: {
  config: DocumentActionsConfig;
  children: ReactNode;
}) {
  return (
    <DocumentActionsContext.Provider value={config}>
      {children}
      <DocumentUrlPreview />
    </DocumentActionsContext.Provider>
  );
}

export function useDocumentActions(): DocumentActionsConfig {
  const ctx = useContext(DocumentActionsContext);
  if (!ctx) {
    throw new Error('useDocumentActions must be used within a DocumentActionsProvider');
  }
  return ctx;
}
