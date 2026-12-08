import type {
  DocumentTemplate,
  Page,
  TemplateField,
  TemplateImport,
  TemplateRevision,
} from '@da/features/templates/types';
import { exportHtmlAsDocx } from '@business-control-ui/word-editor';
import { DOC_TYPE_GROUPS } from '@/features/drafting/fixtures/doc-types';
import { blockHtml } from '@/features/drafting/generated-template';
import { fixtureTemplateId } from '@/features/drafting/onboarding';
import { useDraftingStore } from '@/features/drafting/store';
import { defaultDefinition } from '@/features/drafting/template-definition';
import { usePrototypeStore } from '@/prototype/prototype-store';
import { ApiError } from './api-client';

/**
 * In-memory stand-in for document-automation's template API, so the prototype runs without a
 * backend. Uploads "extract" placeholders over a few seconds; the Flow panel can make the next
 * upload or extraction fail to show the error branches.
 */

const DOCX = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
const EXTRACT_MS = 4500;
const LATENCY_MS = 350;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

interface Entry {
  template: DocumentTemplate;
  file?: File;
  importStartedAt: number;
  failed: boolean;
}

const store = new Map<string, Entry>();

function typeName(docTypeId: string) {
  for (const group of DOC_TYPE_GROUPS) {
    const type = group.docTypes.find((item) => item.id === docTypeId);
    if (type) return { label: type.label.en, category: group };
  }
  return { label: docTypeId, category: DOC_TYPE_GROUPS[0] };
}

function makeTemplate(id: string, name: string, docTypeId: string, filename: string, ready: boolean, createdAt: string): DocumentTemplate {
  const { label, category } = typeName(docTypeId);
  return {
    id,
    name,
    docTypeId,
    typeName: label,
    categoryCode: category.categoryCode,
    categoryLabel: category.categoryLabel.en,
    contentVersion: 1,
    companyId: 1,
    sourceFilename: filename,
    activeRevisionId: ready ? `rev-${id}` : null,
    conversion: { importId: `imp-${id}`, status: ready ? 'ready' : 'uploaded', jobState: null, blockingCount: 0 },
    createdAt,
  };
}

// The company's own library ("My Template").
[
  makeTemplate('tpl-nda', 'Mutual NDA – Vendor', 'nda', 'Mutual_NDA_Vendor.docx', true, '2026-10-02T09:00:00Z'),
  makeTemplate('tpl-service', 'Service Agreement – Consulting', 'service_agreement', 'Service_Agreement.docx', true, '2026-10-20T09:00:00Z'),
].forEach((template) =>
  store.set(template.id, { template, importStartedAt: 0, failed: false }),
);

function get(id: string): Entry {
  const entry = store.get(id);
  if (!entry) throw new ApiError('Template not found', 404);
  return entry;
}

function stage(entry: Entry): TemplateImport['status'] {
  if (entry.failed) return 'failed';
  if (entry.template.activeRevisionId) return 'ready';
  const elapsed = Date.now() - entry.importStartedAt;
  if (elapsed < EXTRACT_MS * 0.3) return 'parsing';
  if (elapsed < EXTRACT_MS * 0.7) return 'structuring';
  if (elapsed < EXTRACT_MS) return 'validating';
  entry.template = {
    ...entry.template,
    activeRevisionId: `rev-${entry.template.id}`,
    conversion: { ...entry.template.conversion!, status: 'ready' },
  };
  return 'ready';
}

/** The saved paragraphs and fields, or the untouched ones for the template's doc type. */
export const definitionOf = (templateId: string) =>
  useDraftingStore.getState().templateDefinitions[templateId] ??
  defaultDefinition(fixtureTemplateId(get(templateId).template.docTypeId));

/** The .docx for a template nobody has uploaded or saved this session, built from its paragraphs. */
const builtFiles = new Map<string, Promise<File>>();
function buildFile(templateId: string) {
  const html = definitionOf(templateId).blocks.map(blockHtml).join('\n');
  const built =
    builtFiles.get(html) ??
    exportHtmlAsDocx(html).then((blob) => new File([blob], 'template.docx', { type: DOCX }));
  builtFiles.set(html, built);
  built.catch(() => builtFiles.delete(html));
  return built;
}

export const templatesApi = {
  list: async (
    page: number,
    pageSize: number,
    filter: { docTypeId?: string; approved?: boolean; scope?: string; sort?: 'name_asc' | 'name_desc' } = {},
  ): Promise<Page<DocumentTemplate>> => {
    await sleep(LATENCY_MS);
    let items = [...store.values()].map((entry) => (stage(entry), entry.template));
    if (filter.docTypeId) items = items.filter((item) => item.docTypeId === filter.docTypeId);
    if (filter.approved) items = items.filter((item) => item.activeRevisionId);
    items.sort((a, b) => a.name.localeCompare(b.name) * (filter.sort === 'name_desc' ? -1 : 1));
    return { items: items.slice((page - 1) * pageSize, page * pageSize), total: items.length, page, pageSize };
  },
  upload: async (file: File, name: string, docTypeId: string): Promise<DocumentTemplate> => {
    await sleep(1200);
    const prototype = usePrototypeStore.getState();
    if (prototype.consumeFailure('upload')) throw new ApiError('Upload failed', 500);
    const id = `tpl-${crypto.randomUUID().slice(0, 8)}`;
    const template = makeTemplate(id, name, docTypeId, file.name, false, new Date().toISOString());
    const failed = prototype.consumeFailure('extract');
    store.set(id, { template, file, importStartedAt: Date.now(), failed });
    return template;
  },
  detail: async (id: string): Promise<DocumentTemplate> => {
    await sleep(LATENCY_MS);
    const entry = get(id);
    stage(entry);
    return entry.template;
  },
  rename: async (id: string, name: string) => {
    const entry = get(id);
    entry.template = { ...entry.template, name };
    return entry.template;
  },
  setDocType: async (id: string, docTypeId: string) => {
    const entry = get(id);
    const { label } = typeName(docTypeId);
    entry.template = { ...entry.template, docTypeId, typeName: label };
    return entry.template;
  },
  remove: async (id: string) => {
    store.delete(id);
  },
  loadFile: async (templateId: string) => {
    const entry = get(templateId);
    const file = entry.file ?? (await buildFile(templateId));
    return { file, contentVersion: entry.template.contentVersion, name: entry.template.name };
  },
  saveTemplateFile: async (templateId: string, file: Blob, _contentVersion: number, _fields?: TemplateField[]) => {
    await sleep(600);
    const entry = get(templateId);
    entry.file = new File([file], 'template.docx', { type: DOCX });
    entry.template = { ...entry.template, contentVersion: entry.template.contentVersion + 1 };
    return entry.template;
  },
  importStatus: async (templateId: string, importId: string): Promise<TemplateImport> => {
    await sleep(LATENCY_MS);
    const entry = get(templateId);
    const status = stage(entry);
    return {
      id: importId,
      templateId,
      status,
      fields: definitionOf(templateId).fields,
      diagnostics: [],
      createdAt: entry.template.createdAt,
      updatedAt: new Date().toISOString(),
      latestJob: { id: `job-${templateId}`, state: status, stage: status },
    };
  },
  retryImport: async (templateId: string, importId: string) => {
    const entry = get(templateId);
    entry.failed = false;
    entry.importStartedAt = Date.now();
    return { importId, jobId: `job-${templateId}`, status: 'uploaded' as const };
  },
  revision: async (templateId: string, revisionId: string): Promise<TemplateRevision> => {
    const entry = get(templateId);
    return { id: revisionId, contentHash: 'mock', candidateVersion: 1, fields: definitionOf(templateId).fields, approvedBy: 1, approvedAt: entry.template.createdAt };
  },
  revisionFile: async (templateId: string) => {
    const { file } = await templatesApi.loadFile(templateId);
    return { blob: file as Blob, filename: `${get(templateId).template.name}.docx`, contentType: DOCX };
  },
};
