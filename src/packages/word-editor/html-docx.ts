import { mountEditor, type DraftEditor } from './document-editor';

/**
 * Converts HTML to a .docx without an editor on screen: mounts an offscreen editor on the HTML,
 * exports it once it is ready, then tears it down. Same approach as the editor's derived copies.
 */
export async function exportHtmlAsDocx(
  html: string,
  { signal }: { signal?: AbortSignal } = {},
): Promise<Blob> {
  signal?.throwIfAborted();
  const wrapper = document.createElement('div');
  wrapper.setAttribute('aria-hidden', 'true');
  // Offscreen but laid out, so the editor's layout engine can measure the pages.
  wrapper.style.cssText = 'position:fixed;left:-10000px;top:0;width:816px;visibility:hidden;';
  const host = document.createElement('div');
  const toolbar = document.createElement('div');
  toolbar.id = `html-docx-${crypto.randomUUID()}`;
  wrapper.append(host, toolbar);
  document.body.append(wrapper);

  const controller = new AbortController();
  let resolveReady: (() => void) | undefined;
  const ready = new Promise<void>((resolve) => (resolveReady = resolve));
  const abort = () => {
    controller.abort();
    resolveReady?.();
  };
  signal?.addEventListener('abort', abort, { once: true });
  let mountError: Error | undefined;
  let editor: DraftEditor | null = null;
  try {
    editor = await mountEditor(host, toolbar, undefined, {
      signal: controller.signal,
      readOnly: true,
      html,
      onReady: () => resolveReady?.(),
      onChange: () => {},
      onSelection: () => {},
      onSections: () => {},
      onActiveSection: () => {},
      onGeometry: () => {},
      onError: (message) => {
        mountError = new Error(message);
        resolveReady?.();
      },
    });
    signal?.throwIfAborted();
    if (!editor) throw new Error('The document could not be opened.');
    await ready;
    signal?.throwIfAborted();
    if (mountError) throw mountError;
    return await editor.exportBlob();
  } finally {
    signal?.removeEventListener('abort', abort);
    editor?.destroy();
    controller.abort();
    wrapper.remove();
  }
}
