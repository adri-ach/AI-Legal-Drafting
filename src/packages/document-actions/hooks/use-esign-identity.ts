import { useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useDocumentActions } from '../context';
import { fetchEkycStatus, fetchEsignCertificate } from '../api/esign-identity-api';

const esignIdentityKeys = {
  ekycStatus: () => ['document-actions', 'esign-identity', 'ekyc-status'] as const,
  certificate: () => ['document-actions', 'esign-identity', 'certificate'] as const,
};

export function useEkycStatus(enabled = true) {
  const { integrations } = useDocumentActions();
  return useQuery({
    queryKey: esignIdentityKeys.ekycStatus(),
    queryFn: () => fetchEkycStatus(integrations.ekycApi),
    enabled,
    staleTime: 5 * 60 * 1000,
  });
}

export function useEsignCertificate(enabled = false) {
  const { integrations } = useDocumentActions();
  return useQuery({
    queryKey: esignIdentityKeys.certificate(),
    queryFn: () => fetchEsignCertificate(integrations.esignApi),
    enabled,
    staleTime: 5 * 60 * 1000,
  });
}

export function usePrefetchEsignCertificate() {
  const { integrations } = useDocumentActions();
  const queryClient = useQueryClient();

  useEffect(() => {
    queryClient.prefetchQuery({
      queryKey: esignIdentityKeys.certificate(),
      queryFn: () => fetchEsignCertificate(integrations.esignApi),
      staleTime: 5 * 60 * 1000,
    });
  }, [queryClient, integrations.esignApi]);
}
