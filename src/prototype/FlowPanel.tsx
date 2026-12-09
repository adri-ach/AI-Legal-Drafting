import { useState } from 'react';
import { useNavigate, useRouterState } from '@tanstack/react-router';
import { ChevronDown, ChevronUp, Play, Upload, Workflow, X } from 'lucide-react';
import { GOVERNING_LAWS } from '@/features/drafting/fixtures/doc-types';
import { TEMPLATES } from '@/features/drafting/fixtures/templates';
import { useDraftingStore } from '@/features/drafting/store';
import { useHeaderStore } from '@/stores/header-store';
import { usePrototypeStore, type Failure } from './prototype-store';
import { sampleFiles } from './vault/files';
import { useUploadStore } from './vault/upload-store';
import { useVaultStore } from './vault/vault-store';

const START_GUIDE_KEY = 'bu7.drafting.startGuideDismissed';

type Launch = 'onboarding' | 'empty' | 'vault' | 'home' | 'first' | 'achilles' | 'templates' | 'questionnaire' | 'editor';
const CONFIRM_KEY = 'bu7.drafting.generateConfirmDismissed';

interface FlowRow {
  id: string;
  title: string;
  launch: Launch;
  steps: string[];
  branches: string[];
  failures?: Array<{ failure: Failure; label: string }>;
  /** Offers the "upload sample files" button. */
  sampleUpload?: boolean;
}

/** Rows follow Figma "Document-Automation": nodes 1346:11076 and 1460:9175, then the editor. */
const ROWS: FlowRow[] = [
  {
    id: 'onboarding',
    title: '0a. Repository, first time',
    launch: 'onboarding',
    steps: [
      'Onboarding (Figma 1494:16995)',
      '“Upload your document”, or drag files onto the page',
      'The upload tray shows progress bottom-right',
      'My Documents lists the files',
      'Click a file to preview it',
    ],
    branches: ['“Create Draft Document” opens the first-time drafting onboarding'],
    sampleUpload: true,
    failures: [{ failure: 'vaultUpload', label: 'Make the next upload fail (Retry)' }],
  },
  {
    id: 'empty',
    title: '0b. Repository, empty state',
    launch: 'empty',
    steps: [
      'My Documents empty state (Figma 1495:24296)',
      '“Upload your document”, or drag files onto the page',
      'The upload tray shows progress bottom-right',
      'My Documents lists the files',
    ],
    branches: ['“Create Draft Document” or the “Draft Document” card opens drafting'],
    sampleUpload: true,
    failures: [{ failure: 'vaultUpload', label: 'Make the next upload fail (Retry)' }],
  },
  {
    id: 'vault',
    title: '0c. My Documents (vault)',
    launch: 'vault',
    steps: [
      'Open a folder; drag files in',
      'Upload the same name again: Replace or Keep both',
      'Add Folder; rename, move or remove from the row menu',
      'Select rows for bulk actions',
      'Sort, filter by status, change page',
      'Search documents and partners',
      'Share with a partner, then revoke',
    ],
    branches: ['Upload sample files twice to get the duplicate-name prompt'],
    sampleUpload: true,
    failures: [{ failure: 'vaultUpload', label: 'Make the next upload fail (Retry)' }],
  },
  {
    id: 'ai',
    title: '1. Describe to AI',
    launch: 'home',
    steps: [
      'Open Home; the start guide appears',
      'Pick “Describe it to AI”, then Continue',
      'Prompt focused, token notice shows',
      'Type the prompt and press send',
      'Generate dialog',
      'AI writes the template',
      'Template saved to My Template',
      'AI extracts the placeholders',
      'Draft is created',
      'Draft opens on the questionnaire',
    ],
    branches: ['6b. Save failed: Try again'],
    failures: [{ failure: 'upload', label: 'Make the next save fail (6b)' }],
  },
  {
    id: 'ready-first',
    title: '2a. Ready template, first time',
    launch: 'first',
    steps: [
      'Start guide: “Use a ready template”',
      'My Template is empty',
      'Create New Template continues in row 3a or 3b',
    ],
    branches: [],
  },
  {
    id: 'ready',
    title: '2b. Ready template, recurring',
    launch: 'home',
    steps: [
      'Start guide: “Use a ready template”',
      'My Template has templates',
      'Hover a card; “Use this template”',
      'Confirm the token cost',
      'Preparing your questionnaire',
      'Draft opens on the questionnaire',
    ],
    branches: ['“Edit template” → template editor → generate from there'],
  },
  {
    id: 'ready-achilles',
    title: '2c. Achilles’s template',
    launch: 'achilles',
    steps: [
      'Template library on Achilles’s Template',
      'Hover a card; “Use this template”',
      'Confirm the token cost',
      'Preparing your questionnaire',
      'Draft opens on the questionnaire',
    ],
    branches: ['“View template” → Use This Template → confirm'],
  },
  {
    id: 'create-review',
    title: '3a. Create template, review',
    launch: 'templates',
    steps: [
      'My Template; click Create New Template',
      'Drop or choose a .docx',
      'Name it and pick the document type',
      'Proceed; review prompt',
      '“Yes, Review Now”: uploading',
      'AI extracts the placeholders',
      'Template editor',
      'Select a field to edit it',
      'Save template; the saved dialog appears',
      'Generate document; confirm the token cost',
      'Preparing your questionnaire',
      'Draft opens on the questionnaire',
    ],
    branches: [
      '5b. Upload failed',
      '6b. Extraction failed',
      '9b. Save template only: stay in the editor',
      '9c. Back to templates: leave prompt',
      '9d. My Template',
    ],
    failures: [
      { failure: 'upload', label: 'Make the next upload fail (5b)' },
      { failure: 'extract', label: 'Make the next extraction fail (6b)' },
    ],
  },
  {
    id: 'create-skip',
    title: '3b. Create template, skip review',
    launch: 'templates',
    steps: [
      'My Template; click Create New Template',
      'Drop or choose a .docx',
      'Name it and pick the document type',
      'Proceed; review prompt',
      '“No, Generate Document”; confirm the token cost',
      'Uploading',
      'AI extracts the placeholders',
      'Preparing your questionnaire',
      'Draft opens on the questionnaire',
    ],
    branches: ['6b. Upload failed', '7b. Extraction failed'],
    failures: [
      { failure: 'upload', label: 'Make the next upload fail (6b)' },
      { failure: 'extract', label: 'Make the next extraction fail (7b)' },
    ],
  },
  {
    id: 'questionnaire',
    title: 'After: Questionnaire',
    launch: 'questionnaire',
    steps: [
      'Questions not answered yet',
      'Choose the counterparty',
      'All answered',
      'Generate: confirm the token cost',
      'AI generates the draft',
      'Document page: draft ready',
    ],
    branches: ['3b. Skip to the editor'],
  },
  {
    id: 'editor',
    title: 'After: Editor',
    launch: 'editor',
    steps: [
      'AI Assistant: empty, then a conversation',
      'AI Review: run review, checking, suggestions, all handled',
      'Tools',
      'Template view',
      'Versions',
      'e-Meterai',
      'e-Sign',
    ],
    branches: ['2b. AI Assistant limit reached'],
  },
  {
    id: 'publish',
    title: 'After: Publish',
    launch: 'editor',
    steps: [
      'Editor: Publish Draft',
      'Publish dialog',
      'Saving the Word version',
      'Converting to PDF',
      'Invite people',
      'Save as template?',
      'Published PDF',
    ],
    branches: ['7b. Share from the PDF viewer'],
  },
];

function useLaunch() {
  const navigate = useNavigate();
  const company = useHeaderStore((s) => s.activeCompany);

  const createDraft = (generated: boolean) => {
    const template = TEMPLATES[0];
    const store = useDraftingStore.getState();
    const draftId = store.createDraft(
      {
        docTypeId: template.docTypeId,
        templateId: template.id,
        language: 'id',
        governingLaw: GOVERNING_LAWS[0],
      },
      {
        companyBase: company ? { businessName: company.name, npwp: company.npwp } : {},
        name: 'Service_Agreement',
      },
    );
    if (generated) store.saveGenerated(draftId);
    void navigate({ to: '/drafts/$draftId', params: { draftId } });
  };

  // The start guide only opens on a fresh visit to Home, so Home launches reload the page.
  const openHome = (hash: string) => {
    window.location.hash = hash;
    window.location.reload();
  };

  return (launch: Launch) => {
    // Every run starts with the guide and the token confirmation switched back on.
    try {
      window.localStorage.removeItem(START_GUIDE_KEY);
      window.localStorage.removeItem(CONFIRM_KEY);
    } catch {
      // Storage blocked: both show anyway.
    }
    switch (launch) {
      case 'onboarding':
      case 'empty':
      case 'vault':
        useUploadStore.getState().dismiss();
        if (launch === 'vault') useVaultStore.getState().seed();
        else useVaultStore.getState().clear();
        void navigate({
          to: '/document-repository',
          search:
            launch === 'onboarding' ? {} : { view: launch === 'vault' ? 'documents' : 'empty' },
        });
        return;
      case 'home':
        openHome('#/drafts/onboarding');
        return;
      case 'first':
        openHome('#/drafts/onboarding?templates=none');
        return;
      case 'achilles':
        void navigate({ to: '/drafts/templates', search: {} });
        return;
      case 'templates':
        void navigate({ to: '/drafts/templates', search: { source: 'mine' } });
        return;
      case 'questionnaire':
        createDraft(false);
        return;
      case 'editor':
        createDraft(true);
    }
  };
}

/** Prototype-only launcher: start any Figma row and switch on its error branches. */
export function FlowPanel() {
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const launch = useLaunch();
  const failNext = usePrototypeStore((s) => s.failNext);
  const setFailNext = usePrototypeStore((s) => s.setFailNext);
  const navigate = useNavigate();
  const location = useRouterState({ select: (s) => s.location });

  // Into the folder on screen; from any other page, into My Documents.
  const uploadSamples = async () => {
    const onRepository = location.pathname === '/document-repository';
    const folder = onRepository ? (location.search as { folder?: string }).folder : undefined;
    if (!onRepository) await navigate({ to: '/document-repository', search: {} });
    useUploadStore.getState().addFiles(await sampleFiles(), folder ?? null);
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-4 left-4 z-[9999] flex items-center gap-2 rounded-full bg-neutral-900 px-4 py-2.5 text-sm font-medium text-white shadow-lg hover:bg-neutral-800"
      >
        <Workflow className="size-4" aria-hidden />
        Flow
      </button>
    );
  }

  return (
    <aside
      aria-label="Prototype flows"
      className="fixed bottom-4 left-4 z-[9999] flex max-h-[80vh] w-[340px] flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white text-neutral-800 shadow-2xl"
    >
      <header className="flex items-center justify-between border-b border-neutral-200 px-4 py-3">
        <div>
          <p className="text-sm font-semibold">AI Legal Drafting flows</p>
          <p className="text-xs text-neutral-500">Start a row, then click through the screens</p>
        </div>
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Close"
          className="rounded-full p-1 text-neutral-500 hover:bg-neutral-100"
        >
          <X className="size-4" />
        </button>
      </header>
      <ol className="flex-1 overflow-y-auto">
        {ROWS.map((row) => {
          const isOpen = expanded === row.id;
          return (
            <li key={row.id} className="border-b border-neutral-100 last:border-0">
              <div className="flex items-center gap-2 px-4 py-2.5">
                <button
                  type="button"
                  onClick={() => setExpanded(isOpen ? null : row.id)}
                  className="flex flex-1 items-center gap-1.5 text-left text-sm font-medium"
                  aria-expanded={isOpen}
                >
                  {isOpen ? (
                    <ChevronUp className="size-4 text-neutral-400" />
                  ) : (
                    <ChevronDown className="size-4 text-neutral-400" />
                  )}
                  {row.title}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    launch(row.launch);
                  }}
                  className="flex items-center gap-1 rounded-full bg-blue-600 px-3 py-1 text-xs font-medium text-white hover:bg-blue-700"
                >
                  <Play className="size-3" aria-hidden />
                  Start
                </button>
              </div>
              {isOpen && (
                <div className="space-y-2 px-4 pb-3 text-xs text-neutral-600">
                  <ol className="list-decimal space-y-0.5 pl-5">
                    {row.steps.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                  {row.branches.length > 0 && (
                    <ul className="space-y-0.5 border-t border-neutral-100 pt-2">
                      {row.branches.map((branch) => (
                        <li key={branch} className="text-neutral-500">
                          ↳ {branch}
                        </li>
                      ))}
                    </ul>
                  )}
                  {row.sampleUpload && (
                    <button
                      type="button"
                      onClick={() => {
                        setOpen(false);
                        void uploadSamples();
                      }}
                      className="flex items-center gap-1.5 rounded-full border border-neutral-300 px-3 py-1 font-medium text-neutral-800 hover:bg-neutral-50"
                    >
                      <Upload className="size-3" aria-hidden />
                      Upload sample files
                    </button>
                  )}
                  {row.failures?.map(({ failure, label }) => (
                    <label key={failure} className="flex items-center gap-2 text-neutral-700">
                      <input
                        type="checkbox"
                        checked={failNext[failure]}
                        onChange={(event) => setFailNext(failure, event.target.checked)}
                      />
                      {label}
                    </label>
                  ))}
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </aside>
  );
}
