/**
 * Rich text for a single clause. The editor toolbar formats the clause being edited with the
 * browser's editing commands; what it produces is reduced to a small allowlist before it is
 * stored, rendered or exported.
 */

const ALLOWED_TAGS = new Set([
  'B',
  'STRONG',
  'I',
  'EM',
  'U',
  'S',
  'STRIKE',
  'SPAN',
  'FONT',
  'UL',
  'OL',
  'LI',
  'BR',
  'DIV',
  'P',
]);
const ALLOWED_STYLES = [
  'color',
  'background-color',
  'font-size',
  'font-weight',
  'font-style',
  'text-decoration',
  'text-decoration-line',
  'text-align',
  'line-height',
];
/** Rejects `url(...)`, `expression(...)` and anything else that is not a plain value. */
const SAFE_STYLE_VALUE = /^[#\w\s.,%()-]+$/;

function cleanStyle(element: HTMLElement): string {
  return ALLOWED_STYLES.flatMap((name) => {
    const value = element.style.getPropertyValue(name).trim();
    if (!value || /url|expression/i.test(value) || !SAFE_STYLE_VALUE.test(value)) return [];
    return [`${name}: ${value}`];
  }).join('; ');
}

function cleanNode(node: Node, doc: Document): Node[] {
  if (node.nodeType === Node.TEXT_NODE) return [doc.createTextNode(node.textContent ?? '')];
  if (!(node instanceof HTMLElement)) return [];
  const children = Array.from(node.childNodes).flatMap((child) => cleanNode(child, doc));
  if (!ALLOWED_TAGS.has(node.tagName)) {
    // Unknown wrappers keep their text; scripts and styles drop entirely.
    return ['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT'].includes(node.tagName) ? [] : children;
  }
  // `<font color>` from foreColor becomes a styled span.
  const tag = node.tagName === 'FONT' ? 'span' : node.tagName.toLowerCase();
  const element = doc.createElement(tag);
  const style = cleanStyle(node);
  const fontColor = node.tagName === 'FONT' ? node.getAttribute('color') : null;
  const merged = [style, fontColor && SAFE_STYLE_VALUE.test(fontColor) ? `color: ${fontColor}` : '']
    .filter(Boolean)
    .join('; ');
  if (merged) element.setAttribute('style', merged);
  children.forEach((child) => element.appendChild(child));
  return [element];
}

/** Keeps only formatting markup: no attributes besides a vetted `style`, no scripts. */
export function sanitizeClauseHtml(html: string): string {
  const template = document.createElement('template');
  template.innerHTML = html;
  const out = document.createElement('div');
  Array.from(template.content.childNodes)
    .flatMap((node) => cleanNode(node, document))
    .forEach((node) => out.appendChild(node));
  return out.innerHTML;
}

export function htmlToText(html: string): string {
  const template = document.createElement('template');
  template.innerHTML = html;
  return template.content.textContent ?? '';
}

export const escapeHtml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** True when the markup carries formatting beyond its text, i.e. worth storing as HTML. */
export const hasFormatting = (html: string) => /<[a-z]/i.test(html);

export type FormatCommand =
  | 'bold'
  | 'italic'
  | 'underline'
  | 'strikeThrough'
  | 'foreColor'
  | 'hiliteColor'
  | 'justifyLeft'
  | 'justifyCenter'
  | 'justifyRight'
  | 'justifyFull'
  | 'insertUnorderedList'
  | 'insertOrderedList'
  | 'undo'
  | 'redo';

/**
 * Runs one formatting command on the current selection. `execCommand` is deprecated but is
 * still the only built-in way to format contentEditable; keeping every call here means it
 * can be swapped for an editor library in one place.
 */
export function applyFormat(command: FormatCommand, value?: string) {
  if (command === 'foreColor' || command === 'hiliteColor') {
    document.execCommand('styleWithCSS', false, 'true');
  }
  document.execCommand(command, false, value);
}

export function isFormatActive(command: FormatCommand): boolean {
  try {
    return document.queryCommandState(command);
  } catch {
    return false;
  }
}

/** Wraps the selection in a span carrying one inline style (font size, line height). */
export function applyInlineStyle(property: 'font-size' | 'line-height', value: string) {
  const selection = window.getSelection();
  if (!selection || selection.rangeCount === 0) return;
  const range = selection.getRangeAt(0);
  if (range.collapsed) return;
  const span = document.createElement('span');
  span.style.setProperty(property, value);
  span.appendChild(range.extractContents());
  range.insertNode(span);
  selection.removeAllRanges();
  const next = document.createRange();
  next.selectNodeContents(span);
  selection.addRange(next);
}
