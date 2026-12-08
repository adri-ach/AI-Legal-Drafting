import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { registerDocumentActionsI18n } from '@business-control-ui/document-actions';

void i18n.use(initReactI18next).init({
  resources: { en: { translation: {} }, id: { translation: {} } },
  lng: 'en',
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
});

registerDocumentActionsI18n(i18n);

export default i18n;
