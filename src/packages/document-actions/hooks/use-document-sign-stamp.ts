import { useMutation } from '@tanstack/react-query';
import { useDocumentActions } from '../context';
import {
  sendEsignDocument,
  requestEsignOtp,
  verifyOtpAndSign,
  cancelEsign,
  requestEstamp,
  type DocEsignSignerPosition,
  type RequestEstampPayload,
} from '../api/document-esign-stamp-api';
import type { DocumentContext } from '../types/document';

export type { DocEsignSignerPosition, RequestEstampPayload };

export function useSendEsignDocument(context: DocumentContext) {
  const { documentApi, onActionSettled } = useDocumentActions();

  return useMutation({
    mutationFn: ({
      documentId,
      signers,
      documentPassword,
    }: {
      documentId: string;
      signers: DocEsignSignerPosition[];
      documentPassword?: string;
    }) => sendEsignDocument(documentApi, documentId, signers, context, documentPassword),
    onSuccess: (_data, variables) => {
      onActionSettled({
        documentId: variables.documentId,
        context,
        quota: 'sign',
        source: 'document',
      });
    },
  });
}

export function useRequestEsignOtp() {
  const { documentApi } = useDocumentActions();
  return useMutation({
    mutationFn: ({ documentId, orderId }: { documentId: string; orderId: string }) =>
      requestEsignOtp(documentApi, documentId, orderId),
  });
}

export function useVerifyOtpAndSign(context: DocumentContext) {
  const { documentApi, onActionSettled } = useDocumentActions();

  return useMutation({
    mutationFn: ({
      documentId,
      requestId,
      orderIdBulk,
      token,
      otpCode,
    }: {
      documentId: string;
      requestId: string;
      orderIdBulk: string;
      token: string;
      otpCode: string;
    }) => verifyOtpAndSign(documentApi, documentId, { requestId, orderIdBulk, token, otpCode }),
    onSuccess: (_data, variables) => {
      onActionSettled({
        documentId: variables.documentId,
        context,
        quota: 'sign',
        source: 'document',
      });
    },
  });
}

export function useCancelDocumentEsign(context: DocumentContext) {
  const { documentApi, onActionSettled } = useDocumentActions();

  return useMutation({
    mutationFn: (documentId: string) => cancelEsign(documentApi, documentId),
    onSuccess: (_data, documentId) => {
      onActionSettled({ documentId, context, quota: 'none', source: 'document' });
    },
  });
}

export function useSubmitDocumentEstamp(context: DocumentContext) {
  const { documentApi, onActionSettled } = useDocumentActions();

  return useMutation({
    mutationFn: ({ documentId, payload }: { documentId: string; payload: RequestEstampPayload }) =>
      requestEstamp(documentApi, documentId, payload, context),
    onSuccess: (_data, variables) => {
      onActionSettled({
        documentId: variables.documentId,
        context,
        quota: 'stamp',
        source: 'document',
      });
    },
  });
}
