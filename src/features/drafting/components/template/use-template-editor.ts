import { useEffect, useRef, useState } from 'react';
import { mountEditor, type DraftEditor } from '@business-control-ui/word-editor';
import { useFlowCopy } from '../../flow-i18n';

interface UseTemplateEditorOptions {
  /** The .docx to open; without one, `html` is opened instead (a generated template). */
  file?: File;
  html?: string;
  /** Opens the document for viewing only (the draft's Template tab): no edits, no saving. */
  readOnly?: boolean;
  /** Fields changed in the side panel; counts as unsaved like an edit in the document. */
  externalDirty?: boolean;
  onStateChange?(state: { dirty: boolean; ready: boolean }): void;
  /** Receives the exported .docx, or null when neither the document nor the fields changed. */
  onSave?(blob: Blob | null, paragraphs: string[]): Promise<void>;
}

/**
 * Mounts the uploaded template in the Word editor (SuperDoc) and owns its save state. The page
 * places the toolbar, the document and "Save template" in different regions, so the editor's
 * refs and save action are lifted here. Ported from document-automation's
 * TemplateCandidateEditor. Save stays enabled when nothing changed: on the creation page it also
 * confirms the extraction as-is.
 */
export function useTemplateEditor({
  file,
  html,
  readOnly = false,
  externalDirty = false,
  onStateChange,
  onSave,
}: UseTemplateEditorOptions) {
  const { copy } = useFlowCopy();
  const hostRef = useRef<HTMLDivElement>(null);
  const toolbarRef = useRef<HTMLDivElement>(null);
  const editor = useRef<DraftEditor | null>(null);
  const [ready, setReady] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    onStateChange?.({ dirty, ready });
  }, [dirty, onStateChange, ready]);

  useEffect(() => {
    if (!hostRef.current || !toolbarRef.current) return;
    const abort = new AbortController();
    let mounted: DraftEditor | null = null;
    setReady(false);
    setDirty(false);
    setError('');
    void mountEditor(hostRef.current, toolbarRef.current, file, {
      signal: abort.signal,
      readOnly,
      ...(file ? {} : { html }),
      onReady: () => setReady(true),
      onChange: () => setDirty(true),
      onSelection: () => undefined,
      onSections: () => undefined,
      onActiveSection: () => undefined,
      onGeometry: () => undefined,
      onError: setError,
    })
      .then((result) => {
        mounted = result;
        if (abort.signal.aborted) result?.destroy();
        else editor.current = result;
      })
      .catch(() => setError(copy.openTemplateFailed));
    return () => {
      abort.abort();
      mounted?.destroy();
      editor.current = null;
    };
  }, [file, html, readOnly, copy.openTemplateFailed]);

  const save = async () => {
    const current = editor.current;
    if (!current || !ready || saving || readOnly || !onSave) return;
    setSaving(true);
    setError('');
    try {
      const revision = current.revision;
      // Tracked deletions are not part of the text.
      const paragraphs = current
        .capturePluginContext()
        .blocks.map((block) =>
          [...(block.deletedRanges ?? [])]
            .reverse()
            .reduce(
              (text, range) => text.slice(0, range.start) + text.slice(range.end),
              block.text,
            ),
        );
      await onSave(dirty || externalDirty ? await current.exportBlob() : null, paragraphs);
      if (editor.current === current && current.revision === revision) setDirty(false);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : copy.saveTemplateFailed);
    } finally {
      setSaving(false);
    }
  };

  /** The open document as .docx — also from a read-only preview (saving a generated template). */
  const exportDocx = async () => {
    const current = editor.current;
    if (!current || !ready) throw new Error(copy.openingTemplate);
    return current.exportBlob();
  };

  /** Renames `{{from}}` to `{{to}}` in the document so a key edited in the panel stays matched. */
  const renameKey = (from: string, to: string) => {
    if (readOnly || !ready || !from || !to || from === to) return;
    try {
      editor.current?.replaceText(`{{${from}}}`, `{{${to}}}`);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : copy.saveTemplateFailed);
    }
  };

  const unsaved = dirty || externalDirty;
  const status =
    error ||
    (saving
      ? copy.savingTemplate
      : unsaved
        ? copy.templateUnsaved
        : ready
          ? copy.templateSaved
          : copy.openingTemplate);

  return {
    hostRef,
    toolbarRef,
    ready,
    unsaved,
    saving,
    error,
    status,
    save,
    renameKey,
    exportDocx,
  };
}
