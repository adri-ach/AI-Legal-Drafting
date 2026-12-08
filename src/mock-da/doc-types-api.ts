import { DOC_TYPE_GROUPS } from '@/features/drafting/fixtures/doc-types';

/** Prototype stand-in for document-automation's doc-types endpoint, built from the fixtures. */
export const docTypesApi = {
  list: async (language: string) => {
    const locale = language === 'id' ? 'id' : 'en';
    return DOC_TYPE_GROUPS.map((group) => ({
      categoryCode: group.categoryCode,
      categoryLabel: group.categoryLabel[locale],
      categoryDescription: group.categoryDescription[locale],
      docTypes: group.docTypes.map((type) => ({
        id: type.id,
        code: type.id,
        label: type.label[locale],
      })),
    }));
  },
};
