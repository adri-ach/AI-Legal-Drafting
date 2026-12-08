import { fixtureTemplateId, type OnboardingTemplate } from '../onboarding';

const achilles = (
  id: string,
  en: string,
  idName: string,
  docTypeId: string,
): OnboardingTemplate => ({
  id: `achilles-${id}`,
  name: { en, id: idName },
  docTypeId,
  templateId: fixtureTemplateId(docTypeId),
  // Standard templates have no owning company, so they can't be edited, renamed or deleted.
  companyId: null,
  curated: true,
});

export const findAchillesTemplate = (id: string) =>
  ACHILLES_TEMPLATES.find((template) => template.id === id);

/** Mock "Achilles's Template" library: ready-made templates curated by Achilles. */
export const ACHILLES_TEMPLATES: OnboardingTemplate[] = [
  achilles('service', 'Service Agreement', 'Perjanjian Jasa', 'service_agreement'),
  achilles('nda-mutual', 'Mutual NDA', 'NDA Timbal Balik', 'nda'),
  achilles('nda-one-way', 'One-way NDA', 'NDA Satu Arah', 'nda'),
  achilles('sale', 'Sale and Purchase Agreement', 'Perjanjian Jual Beli', 'sale_agreement'),
  achilles(
    'circular',
    'AGMS Circular Resolution',
    'Keputusan Sirkuler RUPS',
    'agms_circular_resolution',
  ),
  achilles('bod', 'BOD Resolution', 'Keputusan Direksi', 'bod_resolution'),
  achilles('poa', 'Power of Attorney', 'Surat Kuasa', 'power_of_attorney'),
];
