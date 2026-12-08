import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { docTypesApi } from '@da/features/drafting/api/doc-types-api';
import { docTypeKeys } from '@da/lib/query-keys';
import { DOC_TYPE_GROUPS } from '../fixtures/doc-types';
import { useDraftingLanguage } from '../i18n';
import type { LocalizedDocTypeGroup } from '../types';

/** The fixture doc types, used when document-automation's list can't be loaded. */
const fixtureGroups = (locale: 'en' | 'id'): LocalizedDocTypeGroup[] =>
  DOC_TYPE_GROUPS.map((group) => ({
    categoryCode: group.categoryCode,
    categoryLabel: group.categoryLabel[locale],
    categoryDescription: group.categoryDescription[locale],
    docTypes: group.docTypes.map((type) => ({ id: type.id, label: type.label[locale] })),
  }));

/**
 * The document types `DocTypeSelect` lists. The server checks the doc type id, so these are
 * document-automation's own types, with the fixtures as a fallback.
 */
export function useDocTypeGroups() {
  const { locale } = useDraftingLanguage();
  const docTypes = useQuery({
    queryKey: docTypeKeys.list(locale),
    queryFn: () => docTypesApi.list(locale),
    retry: false,
    staleTime: 5 * 60_000,
  });
  const groups = useMemo<LocalizedDocTypeGroup[]>(
    () =>
      docTypes.data?.length
        ? docTypes.data.map((group) => ({
            ...group,
            categoryCode: group.categoryCode as LocalizedDocTypeGroup['categoryCode'],
            docTypes: group.docTypes.map(({ id, label }) => ({ id, label })),
          }))
        : fixtureGroups(locale),
    [docTypes.data, locale],
  );
  const labelOf = (id?: string) =>
    groups.flatMap((group) => group.docTypes).find((type) => type.id === id)?.label;
  return { groups, labelOf };
}
