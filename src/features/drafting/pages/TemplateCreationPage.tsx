import { useCallback, useEffect, useRef, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useNavigate } from '@tanstack/react-router';
import { useQueryClient } from '@tanstack/react-query';
import { templatesApi } from '@da/features/templates/api/templates-api';
import type { DocumentTemplate, TemplateField } from '@da/features/templates/types';
import { templateKeys } from '@da/lib/query-keys';
import { LeaveTemplateDialog } from '../components/template/LeaveTemplateDialog';
import { TemplateSavedDialog } from '../components/template/TemplateSavedDialog';
import { ShareDialog } from '../components/share/ShareDialog';
import { DynamicFieldsPanel } from '../components/template/DynamicFieldsPanel';
import { TemplateDocumentEditor } from '../components/template/TemplateDocumentEditor';
import { TemplateEditorHeader } from '../components/template/TemplateEditorHeader';
import { TemplateExtraction } from '../components/template/TemplateExtraction';
import { TemplateSidePanel } from '../components/template/TemplateSidePanel';
import { useTemplateEditor } from '../components/template/use-template-editor';
import { useFlowCopy } from '../flow-i18n';
import type { DraftShare, TemplateVersion } from '../types';
import { useLockPageScroll, useTemplateSource } from '../hooks/use-template-source';
import { useGenerateConfirm } from '../hooks/use-generate-confirm';
import { useStartTemplateDraft } from '../hooks/use-start-template-draft';
import { GenerateConfirmDialog } from '../components/flow/GenerateConfirmDialog';
import { PreparingQuestionnaire } from '../components/flow/PreparingQuestionnaire';
import { fromAutomationTemplate, type OnboardingTemplate, fixtureTemplateId } from '../onboarding';
import { defaultDefinition, definitionFromDocument } from '../template-definition';
import { MOCK_AUTHOR, useDraftingStore } from '../store';

interface TemplateCreationPageProps {
  templateId: string;
  folderId: string | null;
}

/**
 * Template creation (wireframe 03.1): an uploaded .docx after AI extraction. While the server
 * extracts, the page waits on the import; once the template has an active revision it opens
 * the document in the Word editor next to its dynamic fields. "Save template" saves both in one
 * request and returns to the onboarding's From Template tab, where the new template is listed.
 * The opened template follows the draft editor's layout: "Save template" in the header, the
 * Word toolbar centered beneath it.
 * The state handling follows document-automation's TemplateWorkspace.
 */
export function TemplateCreationPage({ templateId, folderId }: TemplateCreationPageProps) {
  const { copy } = useFlowCopy();
  const navigate = useNavigate();
  const client = useQueryClient();
  const { template, file, revision, ready, error } = useTemplateSource(templateId);

  const [editorFile, setEditorFile] = useState<File>();
  const [fields, setFields] = useState<TemplateField[]>([]);
  const [savedFields, setSavedFields] = useState('');
  const [documentDirty, setDocumentDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedOpen, setSavedOpen] = useState(false);
  const [leaveOpen, setLeaveOpen] = useState(false);
  const latest = useRef<DocumentTemplate | undefined>(undefined);
  const { starting, startingName, start } = useStartTemplateDraft(folderId);
  const confirmStart = useGenerateConfirm((value: OnboardingTemplate) => start(value));
  const contentVersion = useRef<number | undefined>(undefined);
  const initialized = useRef(false);
  const addTemplateVersion = useDraftingStore((state) => state.addTemplateVersion);

  useEffect(() => {
    if (initialized.current || file.isFetching || revision.isFetching) return;
    if (!file.data || !revision.data) return;
    contentVersion.current = file.data.contentVersion;
    setEditorFile(file.data.file);
    setFields(revision.data.fields);
    setSavedFields(JSON.stringify(revision.data.fields));
    initialized.current = true;
  }, [file.data, revision.data, file.isFetching, revision.isFetching]);

  const fieldsDirty = initialized.current && JSON.stringify(fields) !== savedFields;
  const dirty = documentDirty || fieldsDirty;
  useEffect(() => {
    if (!dirty) return;
    const guard = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', guard);
    return () => window.removeEventListener('beforeunload', guard);
  }, [dirty]);

  const onStateChange = useCallback(
    (state: { dirty: boolean; ready: boolean }) => setDocumentDirty(state.dirty),
    [],
  );
  const onExtracted = useCallback(() => void template.refetch(), [template]);

  // The template now exists on the server, so the first-time (`templates=none`) preview is over.
  const backToTemplates = () =>
    void navigate({
      to: '/drafts/templates',
      search: folderId ? { folderId } : {},
    });
  const leave = () => setLeaveOpen(true);

  // The paragraphs and fields drafts, the questionnaire and the Template tab read from now on.
  const saveDefinition = (paragraphs: string[]) => {
    const { templateDefinitions, setTemplateDefinition } = useDraftingStore.getState();
    const previous =
      templateDefinitions[templateId] ??
      defaultDefinition(fixtureTemplateId(template.data?.docTypeId ?? ''));
    const definition = definitionFromDocument(paragraphs, fields, previous);
    setTemplateDefinition(templateId, definition);
    setFields(definition.fields);
    setSavedFields(JSON.stringify(definition.fields));
    return definition;
  };

  const save = async (blob: Blob | null, paragraphs: string[]) => {
    // An unchanged first save confirms the extraction, so it records the document too.
    const definition =
      blob || !useDraftingStore.getState().templateDefinitions[templateId]
        ? saveDefinition(paragraphs)
        : undefined;
    if (blob) {
      if (contentVersion.current === undefined) throw new Error(copy.templateUnavailable);
      const currentFields = definition?.fields ?? fields;
      setSaving(true);
      try {
        const result = await templatesApi.saveTemplateFile(
          templateId,
          blob,
          contentVersion.current,
          currentFields,
        );
        contentVersion.current = result.contentVersion;
        latest.current = result;
        const saved = useDraftingStore.getState().templateVersions[templateId]?.length ?? 0;
        addTemplateVersion(templateId, {
          label: copy.templateVersionLabel(saved + 1),
          author: MOCK_AUTHOR,
          contentVersion: result.contentVersion,
        });
        setDocumentDirty(false);
      } finally {
        setSaving(false);
      }
    }
    // Stay in the editor after saving; the list is refetched when the user goes back.
    await client.invalidateQueries({
      queryKey: templateKeys.all,
      refetchType: 'none',
    });
    setSavedOpen(true);
  };

  // "Generate document" (after saving) and "Use This Template" end in the same place, so both
  // go through the token-usage confirmation first.
  const startFromTemplate = () => {
    const saved = latest.current ?? template.data;
    if (saved) confirmStart.ask(fromAutomationTemplate(saved));
  };
  const generate = () => {
    setSavedOpen(false);
    startFromTemplate();
  };

  const rename = async (name: string) => {
    await templatesApi.rename(templateId, name);
    await client.invalidateQueries({ queryKey: templateKeys.all });
    await template.refetch();
  };

  const changeDocType = async (docTypeId: string) => {
    await templatesApi.setDocType(templateId, docTypeId);
    await client.invalidateQueries({ queryKey: templateKeys.all });
    await template.refetch();
  };

  const importId = template.data?.conversion?.importId;
  const title = template.data?.name ?? copy.templateLoading;

  if (starting && !savedOpen) {
    return <PreparingQuestionnaire name={startingName} folderId={folderId} />;
  }

  if (!error && ready && editorFile) {
    return (
      <>
        <TemplateWorkspace
          templateId={templateId}
          title={title}
          createdAt={template.data?.createdAt}
          docTypeId={template.data?.docTypeId}
          file={editorFile}
          fields={fields}
          fieldsDirty={fieldsDirty}
          saving={saving}
          onFieldsChange={setFields}
          onStateChange={onStateChange}
          onBack={leave}
          onRename={rename}
          onDocTypeChange={changeDocType}
          onSave={save}
          onUse={startFromTemplate}
        />
        <GenerateConfirmDialog {...confirmStart.dialogProps} />
        {leaveOpen && (
          <LeaveTemplateDialog
            unsaved={dirty}
            onStay={() => setLeaveOpen(false)}
            onLeave={backToTemplates}
          />
        )}
        {savedOpen && (
          <TemplateSavedDialog
            name={title}
            generating={starting}
            onSaveOnly={() => setSavedOpen(false)}
            onGenerate={generate}
          />
        )}
      </>
    );
  }

  return (
    <div className="bg-neutral-75 fixed inset-0 flex flex-col text-neutral-800">
      <TemplateEditorHeader title={title} onBack={leave} extracting />
      {error ? (
        <p role="alert" className="text-error-700 p-6 text-sm">
          {error.message}
        </p>
      ) : template.isPending ? (
        <p role="status" className="p-6 text-sm text-neutral-600">
          {copy.templateLoading}
        </p>
      ) : !ready && importId ? (
        <TemplateExtraction templateId={templateId} importId={importId} onReady={onExtracted} />
      ) : !ready ? (
        <p role="alert" className="p-6 text-sm text-neutral-700">
          {copy.templateUnavailable}
        </p>
      ) : (
        <p role="status" className="p-6 text-sm text-neutral-600">
          {copy.openingTemplate}
        </p>
      )}
    </div>
  );
}

interface TemplateWorkspaceProps {
  templateId: string;
  title: string;
  createdAt?: string;
  file: File;
  fields: TemplateField[];
  fieldsDirty: boolean;
  saving: boolean;
  onFieldsChange(fields: TemplateField[]): void;
  onStateChange(state: { dirty: boolean; ready: boolean }): void;
  onBack(): void;
  onRename(name: string): Promise<void>;
  docTypeId?: string;
  onDocTypeChange(docTypeId: string): Promise<void>;
  onSave(blob: Blob | null, paragraphs: string[]): Promise<void>;
  onUse(): void;
}

/**
 * The opened template, laid out like the draft editor: header with "Save template", the Word
 * toolbar floating centered beneath it, the document on the left and its dynamic fields on the
 * right.
 */
function TemplateWorkspace({
  templateId,
  title,
  createdAt,
  file,
  fields,
  fieldsDirty,
  saving,
  onFieldsChange,
  onStateChange,
  onBack,
  onRename,
  docTypeId,
  onDocTypeChange,
  onSave,
  onUse,
}: TemplateWorkspaceProps) {
  const { copy } = useFlowCopy();
  const editor = useTemplateEditor({
    file,
    externalDirty: fieldsDirty,
    onStateChange,
    onSave,
  });
  useLockPageScroll();
  const [focus, setFocus] = useState<{ key: string; nonce: number } | null>(null);
  // Which placeholder the document marks: the one clicked there or the field opened in the panel.
  const [marked, setMarked] = useState<{ key: string; nonce: number } | null>(null);
  const mark = (key: string) => setMarked((prev) => ({ key, nonce: (prev?.nonce ?? 0) + 1 }));
  const shares = useDraftingStore((state) => state.templateShares[templateId]) ?? NO_SHARES;
  const versions = useDraftingStore((state) => state.templateVersions[templateId]) ?? NO_VERSIONS;
  const [shareOpen, setShareOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const downloadWord = async () => {
    try {
      downloadBlob(await editor.exportDocx(), `${title || 'template'}.docx`);
    } catch (reason) {
      setToast(reason instanceof Error ? reason.message : copy.saveTemplateFailed);
    }
  };
  const renameTemplate = (name: string) =>
    onRename(name).catch((reason: unknown) =>
      setToast(reason instanceof Error ? reason.message : copy.saveTemplateFailed),
    );
  return (
    <div className="bg-neutral-75 fixed inset-0 flex flex-col text-neutral-800">
      <TemplateEditorHeader
        title={title}
        onBack={onBack}
        onRename={(name) => void renameTemplate(name)}
        onShare={() => setShareOpen(true)}
        shareCount={shares.length}
        onDownloadWord={() => void downloadWord()}
        status={editor.status}
        error={editor.error}
        unsaved={editor.unsaved}
        ready={editor.ready}
        saving={editor.saving}
        onSave={() => void editor.save()}
        onUse={onUse}
      />
      {/* SuperDoc fits its toolbar to this box and folds the rest into "⋮", so it needs a width. */}
      <div className="flex shrink-0 justify-center px-4 py-2">
        <div
          ref={editor.toolbarRef}
          id="template-word-toolbar"
          className="word-toolbar min-h-11 w-full max-w-[960px] rounded-xl bg-white px-2 py-1 shadow-[0_1px_2px_rgba(16,24,40,0.06)]"
        />
      </div>
      <main className="grid min-h-0 flex-1 gap-4 px-4 pb-4 md:px-6 lg:grid-cols-[minmax(0,1fr)_400px]">
        <TemplateDocumentEditor
          hostRef={editor.hostRef}
          ready={editor.ready}
          error={editor.error}
          activeKey={marked}
          onPlaceholderClick={(key) => {
            setFocus((prev) => ({ key, nonce: (prev?.nonce ?? 0) + 1 }));
            mark(key);
          }}
        />
        <TemplateSidePanel
          fieldCount={fields.length}
          revealNonce={focus?.nonce}
          versions={versions}
          owner={MOCK_AUTHOR}
          createdAt={createdAt}
          shares={shares}
          onManageAccess={() => setShareOpen(true)}
          docTypeId={docTypeId}
          onDocTypeChange={(id) =>
            void onDocTypeChange(id).catch((reason: unknown) =>
              setToast(reason instanceof Error ? reason.message : copy.saveTemplateFailed),
            )
          }
          fields={
            <DynamicFieldsPanel
              fields={fields}
              disabled={saving}
              focus={focus}
              onChange={onFieldsChange}
              onReveal={mark}
              onRenameKey={editor.renameKey}
            />
          }
        />
      </main>
      {shareOpen && (
        <ShareDialog
          open
          kind="template"
          draft={{ id: templateId, name: title, shares }}
          ownerName={MOCK_AUTHOR}
          onOpenChange={setShareOpen}
          notify={setToast}
        />
      )}
      {toast && (
        <div
          role="status"
          className="shadow-elevation-2 fixed bottom-6 left-1/2 z-[var(--z-toast)] flex -translate-x-1/2 items-center gap-2 rounded-full bg-neutral-900 px-4 py-2.5 text-sm text-white"
        >
          <CheckCircle2 aria-hidden="true" className="text-success-500 size-4" />
          {toast}
        </div>
      )}
    </div>
  );
}

const NO_SHARES: DraftShare[] = [];
const NO_VERSIONS: TemplateVersion[] = [];

function downloadBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}
