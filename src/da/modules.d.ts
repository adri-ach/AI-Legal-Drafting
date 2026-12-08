// Types for the document-automation modules this app reuses through the `@da/` alias (see
// dr-source.ts). Declared by hand for the same reason as dr/modules.d.ts: those files import
// document-automation's own `@/` alias, which tsc would resolve to this app's src. Only the
// surface used here is typed; it mirrors document-automation/src/features/templates.
declare module '@da/features/templates/types' {
  export type TemplateConversionStatus =
    | 'uploaded'
    | 'parsing'
    | 'structuring'
    | 'validating'
    | 'needs_review'
    | 'ready'
    | 'failed';
  export interface TemplateConversion {
    importId: string;
    status: TemplateConversionStatus;
    jobState: string | null;
    blockingCount: number;
  }
  export type TemplateFieldType =
    | 'text'
    | 'number'
    | 'money'
    | 'date'
    | 'percent'
    | 'email'
    | 'phone'
    | 'address'
    | 'id_number'
    | 'dataset'
    | 'options'
    | 'period';
  export type TemplateFieldBinding =
    | { source: 'manual' }
    | { source: 'company'; field: 'name' | 'address' | 'npwp' }
    | { source: 'questionnaire'; key: string }
    /** A dataset block: one record (your company, a business partner) fills its members. */
    | { source: 'dataset'; dataset: 'company' | 'partners' }
    | {
        source: 'party';
        role: string;
        field:
          | 'name'
          | 'address'
          | 'npwp'
          | 'email'
          | 'phone'
          | 'representativeName'
          | 'representativeTitle';
      };
  export interface TemplateField {
    key: string;
    label: string;
    type: TemplateFieldType;
    required?: boolean;
    group?: string;
    binding?: TemplateFieldBinding;
    sampleValue?: string;
    paragraphIds?: string[];
    /** A `dataset` field: the placeholders one record (e.g. a business partner) fills. */
    members?: string[];
    /** An `options` field: the preset choices, in order; an "Other" free-text choice always follows. */
    options?: string[];
  }
  export interface ImportDiagnostic {
    paragraphId?: string;
    code: string;
    severity: 'blocking' | 'warning';
    message: string;
  }
  export interface TemplateImport {
    id: string;
    templateId: string;
    status: TemplateConversionStatus;
    fields?: TemplateField[];
    diagnostics: ImportDiagnostic[];
    createdAt: string;
    updatedAt: string;
    latestJob: { id: string; state: string; stage: string } | null;
  }
  export interface DocumentTemplate {
    id: string;
    name: string;
    docTypeId: string;
    typeName: string;
    categoryCode?: string;
    categoryLabel?: string;
    contentVersion: number;
    companyId: number | null;
    sourceFilename: string;
    activeRevisionId?: string | null;
    conversion?: TemplateConversion;
    createdAt: string;
  }
  export interface TemplateRevision {
    id: string;
    contentHash: string;
    candidateVersion: number;
    fields: TemplateField[];
    approvedBy: number;
    approvedAt: string;
  }
  export interface Page<T> {
    items: T[];
    total: number;
    page: number;
    pageSize: number;
  }
}

declare module '@da/features/templates/api/templates-api' {
  import type {
    DocumentTemplate,
    Page,
    TemplateField,
    TemplateImport,
    TemplateRevision,
  } from '@da/features/templates/types';
  export const templatesApi: {
    list: (
      page: number,
      pageSize: number,
      filter?: {
        docTypeId?: string;
        approved?: boolean;
        scope?: 'company' | 'standard';
        sort?: 'name_asc' | 'name_desc';
      },
    ) => Promise<Page<DocumentTemplate>>;
    upload: (
      file: File,
      name: string,
      docTypeId: string,
      requestId?: string,
    ) => Promise<DocumentTemplate>;
    detail: (id: string) => Promise<DocumentTemplate>;
    loadFile: (
      templateId: string,
      signal?: AbortSignal,
    ) => Promise<{ file: File; contentVersion: number; name: string }>;
    saveTemplateFile: (
      templateId: string,
      file: Blob,
      contentVersion: number,
      fields?: TemplateField[],
    ) => Promise<DocumentTemplate>;
    importStatus: (templateId: string, importId: string) => Promise<TemplateImport>;
    retryImport: (
      templateId: string,
      importId: string,
      requestId: string,
    ) => Promise<{ importId: string; jobId: string; status: 'uploaded' }>;
    revision: (templateId: string, revisionId: string) => Promise<TemplateRevision>;
    rename: (id: string, name: string) => Promise<DocumentTemplate>;
    setDocType: (id: string, docTypeId: string) => Promise<DocumentTemplate>;
    remove: (id: string) => Promise<void>;
    revisionFile: (
      templateId: string,
      revisionId: string,
    ) => Promise<{ blob: Blob; filename: string; contentType: string }>;
  };
}

declare module '@da/features/drafting/api/docx-api' {
  export function downloadBlob(blob: Blob, filename: string): void;
}

declare module '@da/lib/api-client' {
  export class ApiError extends Error {
    readonly status: number;
    readonly code?: string;
    constructor(message: string, status: number, code?: string);
  }
}

declare module '@da/features/drafting/api/doc-types-api' {
  export interface DocTypeGroup {
    categoryCode: string;
    categoryLabel: string;
    categoryDescription: string;
    docTypes: Array<{ id: string; code: string; label: string }>;
  }
  export const docTypesApi: { list: (language: string) => Promise<DocTypeGroup[]> };
}

declare module '@da/lib/query-keys' {
  export const docTypeKeys: {
    all: readonly ['doc-types'];
    list: (language: string) => readonly unknown[];
  };
  export const templateKeys: {
    all: readonly ['templates'];
    list: (
      page: number,
      pageSize: number,
      docTypeId?: string,
      approved?: boolean,
      scope?: string,
      sort?: string,
    ) => readonly unknown[];
    import: (templateId: string, importId: string) => readonly unknown[];
    revision: (templateId: string, revisionId: string) => readonly unknown[];
  };
}
