import type { i18n as I18n } from 'i18next';
import en from './locales/en.json';
import id from './locales/id.json';

/**
 * Merges this package's translation keys into the host's i18next instance
 * without overwriting anything the host already defines — a host that owns
 * the same `documentRepository.*` namespace (document-repository itself)
 * keeps its own byte-identical strings.
 */
export function registerDocumentActionsI18n(i18n: I18n): void {
  i18n.addResourceBundle('en', 'translation', en, true, false);
  i18n.addResourceBundle('id', 'translation', id, true, false);
}
