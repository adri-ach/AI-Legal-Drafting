import { useEffect, useRef, useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useQueryClient, type QueryClient } from '@tanstack/react-query';
import { exportHtmlAsDocx } from '@business-control-ui/word-editor';
import { templatesApi } from '@da/features/templates/api/templates-api';
import type { DocumentTemplate } from '@da/features/templates/types';
import { templateKeys } from '@da/lib/query-keys';
import { saveGeneratedTemplate } from '../api/save-generated-template';
import { GOVERNING_LAWS } from '../fixtures/doc-types';
import { generateTemplate } from '../generated-template';
import { waitForAi } from '../mock-ai';
import { useDraftingStore } from '../store';
import type { CompanyFacts, GeneratedTemplate, SourceTemplate } from '../types';

export type AutoDraftStage = 'generating' | 'saving' | 'extracting' | 'creating';

/** Polling for the server's placeholder extraction. Tests shorten it. */
export const autoDraftTiming = { pollMs: 2000, timeoutMs: 180_000 };

const ACTIVE = ['uploaded', 'parsing', 'structuring', 'validating'];
const FAILED = ['failed', 'needs_review'];

/** What a run has finished so far; a retry picks up from the first missing piece. */
interface AutoDraftJob {
  prompt: string;
  /** One per run: a retried upload can't create a second template. */
  requestId: string;
  generated?: GeneratedTemplate;
  template?: DocumentTemplate;
  source?: SourceTemplate;
}

interface PrepareOptions {
  client: QueryClient;
  signal: AbortSignal;
  onStage(stage: AutoDraftStage, detail?: string): void;
}

const sleep = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const timer = window.setTimeout(resolve, ms);
    signal.addEventListener(
      'abort',
      () => {
        window.clearTimeout(timer);
        reject(signal.reason);
      },
      { once: true },
    );
  });

/** Polls the upload's import until the server has extracted the placeholders. */
async function waitForExtraction(
  template: DocumentTemplate,
  { signal, onStage }: PrepareOptions,
): Promise<string> {
  const importId = template.conversion?.importId;
  const deadline = Date.now() + autoDraftTiming.timeoutMs;
  if (importId) {
    for (;;) {
      signal.throwIfAborted();
      const status = await templatesApi.importStatus(template.id, importId);
      if (FAILED.includes(status.status)) throw new Error(status.status);
      if (!ACTIVE.includes(status.status)) break;
      onStage('extracting', status.latestJob?.stage);
      if (Date.now() > deadline) throw new Error('timeout');
      await sleep(autoDraftTiming.pollMs, signal);
    }
  }
  // The active revision lands on the template once the import is ready.
  for (;;) {
    signal.throwIfAborted();
    const detail = await templatesApi.detail(template.id);
    if (detail.activeRevisionId) return detail.activeRevisionId;
    if (Date.now() > deadline) throw new Error('timeout');
    await sleep(autoDraftTiming.pollMs, signal);
  }
}

/**
 * Stages 1–3 of the prompt flow: generate the template, save it to the company library as .docx,
 * then wait for the server's AI to extract its placeholders. Fills `job` as it goes.
 */
export async function prepareTemplate(job: AutoDraftJob, options: PrepareOptions) {
  const { client, signal, onStage } = options;
  if (!job.generated) {
    onStage('generating');
    await waitForAi();
    signal.throwIfAborted();
    job.generated = generateTemplate(job.prompt);
  }
  if (!job.template) {
    onStage('saving');
    const docx = await exportHtmlAsDocx(job.generated.html, { signal });
    job.template = await saveGeneratedTemplate(client, job.generated, docx, job.requestId);
    void client.invalidateQueries({ queryKey: templateKeys.all });
  }
  if (!job.source) {
    onStage('extracting');
    const revisionId = await waitForExtraction(job.template, options);
    job.source = { id: job.template.id, name: job.template.name, revisionId };
    void client.invalidateQueries({ queryKey: templateKeys.all });
  }
  return { generated: job.generated, source: job.source };
}

/**
 * The Home prompt, end to end: the generated template is saved to My Template, its placeholders
 * are extracted, and the draft is created and opened on the questionnaire so the user can review
 * the fields before generating the document. On failure
 * `retry` resumes where it stopped, and `continueLocal` opens the draft from the generated
 * template without saving it.
 */
export function useAutoDraft(folderId: string | null, companyBase: Partial<CompanyFacts>) {
  const navigate = useNavigate();
  const client = useQueryClient();
  const job = useRef<AutoDraftJob | null>(null);
  const abort = useRef<AbortController | null>(null);
  const [stage, setStage] = useState<AutoDraftStage | null>(null);
  const [detail, setDetail] = useState<string | undefined>(undefined);
  const [failed, setFailed] = useState(false);

  useEffect(() => () => abort.current?.abort(), []);

  const openDraft = (generated: GeneratedTemplate, source?: SourceTemplate) => {
    const store = useDraftingStore.getState();
    const draftId = store.createDraft(
      {
        docTypeId: generated.docTypeId,
        templateId: generated.templateId,
        language: 'id',
        governingLaw: GOVERNING_LAWS[0],
      },
      {
        companyBase,
        folderId,
        name: generated.name.replace(/\s+/g, '_'),
        aiPrepared: true,
        ...(source ? { sourceTemplate: source } : { generatedTemplate: generated }),
      },
    );
    void navigate({ to: '/drafts/$draftId', params: { draftId } });
  };

  const execute = async () => {
    const current = job.current;
    if (!current) return;
    abort.current?.abort();
    const controller = new AbortController();
    abort.current = controller;
    setFailed(false);
    try {
      const { generated, source } = await prepareTemplate(current, {
        client,
        signal: controller.signal,
        onStage: (next, nextDetail) => {
          setStage(next);
          setDetail(nextDetail);
        },
      });
      setStage('creating');
      setDetail(undefined);
      openDraft(generated, source);
    } catch {
      if (!controller.signal.aborted) setFailed(true);
    }
  };

  const run = (prompt: string) => {
    job.current = { prompt, requestId: crypto.randomUUID() };
    setStage('generating');
    void execute();
  };

  const continueLocal = () => {
    const current = job.current;
    if (!current) return;
    abort.current?.abort();
    setFailed(false);
    setStage('creating');
    openDraft(current.generated ?? generateTemplate(current.prompt));
  };

  return {
    /** Set while a prompt is being turned into a draft (also while showing a failure). */
    stage,
    detail,
    failed,
    run,
    retry: () => void execute(),
    continueLocal,
  };
}
