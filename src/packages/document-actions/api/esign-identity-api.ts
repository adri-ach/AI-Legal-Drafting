import { createJsonClient } from './json-client';
import type { EkycStatusResponse, EsignCertificateResponse } from '../types/esign';

export function fetchEkycStatus(ekycApiBaseUrl: string): Promise<EkycStatusResponse> {
  return createJsonClient(ekycApiBaseUrl).fetch<EkycStatusResponse>('/api/v1/kyc-esignature-users');
}

export function fetchEsignCertificate(esignApiBaseUrl: string): Promise<EsignCertificateResponse> {
  return createJsonClient(esignApiBaseUrl).fetch<EsignCertificateResponse>('/api/v1/certificates');
}
