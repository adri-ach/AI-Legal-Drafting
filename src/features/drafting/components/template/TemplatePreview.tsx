import { useState } from 'react';
import { PencilLine } from 'lucide-react';
import type { TemplateField } from '@da/features/templates/types';
import { useFlowCopy } from '../../flow-i18n';
import { useLockPageScroll, useTemplateSource } from '../../hooks/use-template-source';
import type { GeneratedTemplate, SourceTemplate } from '../../types';
import { DynamicFieldsPanel } from './DynamicFieldsPanel';
import { TemplateDocumentEditor } from './TemplateDocumentEditor';
import { useTemplateEditor } from './use-template-editor';

type Reveal = { key: string; nonce: number } | null;

export interface TemplatePreviewActions {
  /** "Use This Template": open the draft (My Draft). */
  onUse?(): void;
  /** "Edit Template": `exportDocx` hands over the shown document (a generated one is uploaded). */
  onEdit(exportDocx: () => Promise<Blob>): void;
  /** Edit is saving the generated template to the library. */
  editing?: boolean;
  editError?: string;
}

/**
 * The draft page's "Template" tab (Figma "Template Preview", 1349:12305): the template behind
 * the draft — a library template, or one an AI Draft prompt generated — opened read-only in
 * the Word editor beside its dynamic fields. While the draft is only a template (My Draft locked)
 * `actions` adds Edit Template | Use This Template; on the document editor it is a plain
 * reference, without them.
 */
export function TemplatePreview({
  source,
  actions,
  canEdit = true,
}: {
  source: SourceTemplate | GeneratedTemplate;
  actions?: TemplatePreviewActions;
  /** False hides Edit Template for a generated template (Achilles's read-only templates). */
  canEdit?: boolean;
}) {
  if ('kind' in source) {
    return (
      <TemplatePreviewWorkspace
        name={source.name}
        html={source.html}
        fields={source.fields}
        canEdit={canEdit}
        actions={actions}
      />
    );
  }
  return <LibraryTemplatePreview source={source} actions={actions} />;
}

function LibraryTemplatePreview({
  source,
  actions,
}: {
  source: SourceTemplate;
  actions?: TemplatePreviewActions;
}) {
  const { copy } = useFlowCopy();
  const { template, file, revision, ready, error } = useTemplateSource(
    source.id,
    source.revisionId,
  );

  const message = error
    ? error.message
    : template.isPending
      ? copy.templateLoading
      : !ready
        ? copy.templateUnavailable
        : null;
  if (message || !file.data) {
    return (
      <p
        role={error || (!template.isPending && !ready) ? 'alert' : 'status'}
        className="p-6 text-sm text-neutral-600"
      >
        {message ?? copy.openingTemplate}
      </p>
    );
  }
  return (
    <TemplatePreviewWorkspace
      name={template.data?.name ?? source.name}
      file={file.data.file}
      fields={revision.data?.fields ?? []}
      // Standard templates are read-only, as on the template list.
      canEdit={template.data?.companyId != null}
      actions={actions}
    />
  );
}

function TemplatePreviewWorkspace({
  name,
  file,
  html,
  fields,
  canEdit,
  actions,
}: {
  name: string;
  file?: File;
  html?: string;
  fields: TemplateField[];
  canEdit: boolean;
  actions?: TemplatePreviewActions;
}) {
  const { copy } = useFlowCopy();
  const editor = useTemplateEditor({ file, html, readOnly: true });
  useLockPageScroll();
  const [focus, setFocus] = useState<Reveal>(null);
  const [marked, setMarked] = useState<Reveal>(null);
  const mark = (key: string) => setMarked((prev) => ({ key, nonce: (prev?.nonce ?? 0) + 1 }));
  const editing = actions?.editing ?? false;
  const buttons = actions && (
    <div className="mt-3 flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2">
        {canEdit && (
          <button
            type="button"
            onClick={() => actions.onEdit(editor.exportDocx)}
            disabled={editing || !editor.ready}
            className="rounded-infinite focus-visible:ring-brand-600 flex min-h-8 items-center gap-1.5 border border-neutral-800 bg-white px-4 py-1.5 text-xs font-medium text-neutral-900 outline-none transition-colors duration-150 hover:bg-neutral-100 focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <PencilLine aria-hidden="true" className="size-3.5" />
            {editing ? copy.savingTemplateToLibrary : copy.editTemplateAction}
          </button>
        )}
        {actions.onUse && (
          <button
            type="button"
            onClick={actions.onUse}
            disabled={editing}
            className="rounded-infinite focus-visible:ring-brand-600 flex min-h-8 items-center bg-neutral-900 px-4 py-1.5 text-xs font-medium text-white outline-none transition-colors duration-150 hover:bg-neutral-700 focus-visible:ring-2 focus-visible:ring-offset-2 active:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {copy.useThisTemplateAction}
          </button>
        )}
      </div>
      {actions.editError && (
        <p role="alert" className="text-xs text-red-700">
          {actions.editError}
        </p>
      )}
    </div>
  );
  return (
    <section
      aria-label={copy.templatePreviewLabel(name)}
      className="grid min-h-0 flex-1 gap-4 px-4 pb-4 pt-2 md:px-6 lg:grid-cols-[minmax(0,1fr)_400px]"
    >
      {/* SuperDoc needs a toolbar host; the draft page keeps its own toolbar, so this one stays hidden. */}
      {/* SuperDoc looks its toolbar up by `#id`, so the host needs one. */}
      <div ref={editor.toolbarRef} id="template-preview-toolbar" hidden />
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
      <DynamicFieldsPanel
        fields={fields}
        readOnly
        focus={focus}
        onReveal={mark}
        actions={buttons}
      />
    </section>
  );
}
