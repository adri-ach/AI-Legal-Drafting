/**
 * API client functions for e-signature and e-stamp on unified documents
 * (internal/workspace/expert-assistance documents served by business-control-api).
 */
import type { HttpClient } from '../context';
import type { DocumentContext } from '../types/document';

export interface DocEsignSignerPosition {
  lowerLeftX: number;
  lowerLeftY: number;
  upperRightX: number;
  upperRightY: number;
  page: number;
  varLocation: string;
  varReason: string;
}

export interface SendEsignResponse {
  orderId: string;
  requestId: string;
  orderType: 'SYSTEM' | string;
}

export interface EsignOtpResponse {
  orderIdBulk: string;
  token: string;
}

export interface DocEsignPageDetail {
  pageNumber: number;
  llx: number;
  lly: number;
  urx: number;
  ury: number;
}

export interface RequestEstampPayload {
  identityType: string;
  identityNumber: string;
  identityName: string;
  documentName: string;
  documentDate: string;
  documentType: string;
  documentNumber: string;
  location: string;
  pageDetails: DocEsignPageDetail[];
  documentPassword?: string;
}

function contextQuery(context: DocumentContext): string {
  const params = new URLSearchParams({ document_type: context.document_type });
  if (context.document_type === 'workspace' && context.workspace_id) {
    params.set('workspace_id', context.workspace_id);
  }
  return `?${params.toString()}`;
}

export function sendEsignDocument(
  client: HttpClient,
  documentId: string,
  signers: DocEsignSignerPosition[],
  context: DocumentContext,
  documentPassword?: string,
): Promise<SendEsignResponse> {
  return client.fetch<SendEsignResponse>(
    `/api/documents/${documentId}/esign/send${contextQuery(context)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ signers, documentPassword }),
    },
  );
}

export function requestEsignOtp(
  client: HttpClient,
  documentId: string,
  orderId: string,
): Promise<EsignOtpResponse> {
  return client.fetch<EsignOtpResponse>(`/api/documents/${documentId}/esign/otp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ orderId }),
  });
}

export function verifyOtpAndSign(
  client: HttpClient,
  documentId: string,
  payload: { requestId: string; orderIdBulk: string; token: string; otpCode: string },
): Promise<{ message: string }> {
  return client.fetch<{ message: string }>(`/api/documents/${documentId}/esign/sign`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}

export function cancelEsign(client: HttpClient, documentId: string): Promise<{ message: string }> {
  return client.fetch<{ message: string }>(`/api/documents/${documentId}/esign/cancel`, {
    method: 'PATCH',
  });
}

export function requestEstamp(
  client: HttpClient,
  documentId: string,
  payload: RequestEstampPayload,
  context: DocumentContext,
): Promise<{ message: string }> {
  return client.fetch<{ message: string }>(
    `/api/documents/${documentId}/estamp${contextQuery(context)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    },
  );
}
