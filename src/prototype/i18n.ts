import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { registerDocumentActionsI18n } from '@business-control-ui/document-actions';

/** Copied from document-repository's English locale (`documentRepository.driveUpload`). */
const driveUpload = {
  dropHint: 'Drop files to upload them to',
  trayLabel: 'Uploads',
  uploading_one: 'Uploading {{count}} item',
  uploading_other: 'Uploading {{count}} items',
  complete_one: '{{count}} upload complete',
  complete_other: '{{count}} uploads complete',
  failed_one: '{{count}} upload failed',
  failed_other: '{{count}} uploads failed',
  cancel: 'Cancel',
  retry: 'Retry',
  newVersion: 'New version',
  expand: 'Expand upload list',
  collapse: 'Collapse upload list',
  close: 'Close',
  options: {
    title: 'Upload options',
    description_one:
      '{{name}} already exists in this folder. Replace it with a new version, or keep both files?',
    description_other:
      '{{count}} files already exist in this folder. Replace them with new versions, or keep both?',
    replace_one: 'Replace existing file',
    replace_other: 'Replace existing files',
    keep_one: 'Keep both files',
    keep_other: 'Keep all files',
  },
};

void i18n.use(initReactI18next).init({
  resources: {
    en: { translation: { documentRepository: { driveUpload } } },
    id: { translation: {} },
  },
  lng: 'en',
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
});

registerDocumentActionsI18n(i18n);

export default i18n;
