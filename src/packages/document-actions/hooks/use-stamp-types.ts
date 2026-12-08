import { useQuery } from '@tanstack/react-query';
import { useDocumentActions } from '../context';
import { fetchStampIdentityTypes, fetchStampDocumentTypes } from '../api/estamp-lookup-api';

const stampTypeKeys = {
  identityTypes: () => ['document-actions', 'stamp-types', 'identity'] as const,
  documentTypes: () => ['document-actions', 'stamp-types', 'document'] as const,
};

export function useStampIdentityTypes() {
  const { integrations } = useDocumentActions();
  return useQuery({
    queryKey: stampTypeKeys.identityTypes(),
    queryFn: () => fetchStampIdentityTypes(integrations.stampApi),
    staleTime: 5 * 60 * 1000,
  });
}

export function useStampDocumentTypes() {
  const { integrations } = useDocumentActions();
  return useQuery({
    queryKey: stampTypeKeys.documentTypes(),
    queryFn: () => fetchStampDocumentTypes(integrations.stampApi),
    staleTime: 5 * 60 * 1000,
  });
}
