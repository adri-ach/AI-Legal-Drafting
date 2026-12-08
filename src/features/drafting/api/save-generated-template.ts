import type { QueryClient } from '@tanstack/react-query';
import { docTypesApi } from '@da/features/drafting/api/doc-types-api';
import { templatesApi } from '@da/features/templates/api/templates-api';
import type { DocumentTemplate } from '@da/features/templates/types';
import { docTypeKeys } from '@da/lib/query-keys';
import { DOC_TYPE_GROUPS } from '../fixtures/doc-types';
import type { GeneratedTemplate } from '../types';

const DOCX_TYPE = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

const normalize = (value: string) => value.trim().toLowerCase();

/**
 * The server only accepts its own doc type ids (UUIDs), while generated templates carry the
 * fixture id (`nda`). Match the fixture type to the server's list by its English label.
 */
export function serverDocTypeId(
  fixtureId: string,
  groups: { docTypes: { id: string; label: string }[] }[],
): string | undefined {
  const types = groups.flatMap((group) => group.docTypes);
  if (types.some((type) => type.id === fixtureId)) return fixtureId;
  const label = DOC_TYPE_GROUPS.flatMap((group) => group.docTypes).find(
    (type) => type.id === fixtureId,
  )?.label.en;
  if (!label) return undefined;
  return types.find((type) => normalize(type.label) === normalize(label))?.id;
}

/**
 * Uploads a generated template (as .docx) to the company library, where the server extracts its
 * placeholders. `requestId` makes the upload idempotent: a retry with the same id can't create a
 * second template.
 */
export async function saveGeneratedTemplate(
  client: QueryClient,
  generated: GeneratedTemplate,
  docx: Blob,
  requestId: string,
): Promise<DocumentTemplate> {
  const groups = await client.fetchQuery({
    queryKey: docTypeKeys.list('en'),
    queryFn: () => docTypesApi.list('en'),
    staleTime: 5 * 60_000,
  });
  const docTypeId = serverDocTypeId(generated.docTypeId, groups);
  if (!docTypeId) throw new Error(`No server doc type for ${generated.docTypeId}`);
  const file = new File([docx], `${generated.name.replace(/\s+/g, '_')}.docx`, {
    type: DOCX_TYPE,
  });
  return templatesApi.upload(file, generated.name, docTypeId, requestId);
}
