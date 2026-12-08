import { createJsonClient } from './json-client';
import type { IdentityType, StampDocumentType } from '../types/estamp';

interface IdentityTypesResponse {
  data: IdentityType[];
}

interface DocumentTypesResponse {
  data: StampDocumentType[];
}

export async function fetchStampIdentityTypes(stampApiBaseUrl: string): Promise<IdentityType[]> {
  const res = await createJsonClient(stampApiBaseUrl).fetch<IdentityTypesResponse>(
    '/api/v1/stamps/identity-types',
  );
  return res.data;
}

export async function fetchStampDocumentTypes(
  stampApiBaseUrl: string,
): Promise<StampDocumentType[]> {
  const res = await createJsonClient(stampApiBaseUrl).fetch<DocumentTypesResponse>(
    '/api/v1/stamps/document-types',
  );
  return res.data;
}
