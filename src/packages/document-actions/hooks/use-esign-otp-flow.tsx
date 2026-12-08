import { useCallback, useRef, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useDocumentActions, type LegacyDocumentLike } from '../context';
import { ESignOtpDialog } from '../components/ESignOtpDialog';
import {
  useSendEsignDocument,
  useRequestEsignOtp,
  useVerifyOtpAndSign as useVerifyOtpAndSignDoc,
  useCancelDocumentEsign,
  type DocEsignSignerPosition,
} from './use-document-sign-stamp';
import { useESignStore } from '../stores/esign-store';
import type { Document, DocumentContext } from '../types/document';

export type SigningPhase = 'idle' | 'awaiting-otp' | 'awaiting-verify';

export interface InFlightOrder {
  orderId: string;
  requestId: string;
  orderType: string;
}

/** Signature positions in the e-Sign store, converted to the API's PDF coordinates. */
export function buildEsignSigners(location: string): DocEsignSignerPosition[] {
  const { pdfDimensions: dims, getAllPositions } = useESignStore.getState();
  if (!dims) return [];

  const scaleX = dims.originalWidth / dims.displayWidth;
  const scaleY = dims.originalHeight / dims.displayHeight;

  return getAllPositions().map((pos) => {
    const lowerLeftX = Math.round(pos.x * scaleX);
    const upperRightY = Math.round(dims.originalHeight - pos.y * scaleY);
    const upperRightX = Math.round(lowerLeftX + pos.width * scaleX);
    const lowerLeftY = Math.round(upperRightY - pos.height * scaleY);

    return {
      lowerLeftX,
      lowerLeftY,
      upperRightX,
      upperRightY,
      page: pos.page,
      varLocation: location,
      varReason: '',
    };
  });
}

interface UseEsignOtpFlowParams {
  /** Exactly one of these is the document being signed. */
  legacyDoc: LegacyDocumentLike | null;
  activeDoc: Document | null;
  context: DocumentContext;
  documentPassword?: string;
  /** Fired once the document is signed (OTP verified, or a SYSTEM order sent). */
  onSigned: () => void;
  /** Optional follow-up before completing a successfully verified OTP flow. */
  onOtpVerified?: () => void;
}

/**
 * The e-Sign send → request OTP → verify flow, shared by the e-Sign action and
 * the guided e-Meterai flow's optional e-Sign step.
 */
export function useEsignOtpFlow({
  legacyDoc,
  activeDoc,
  context,
  documentPassword,
  onSigned,
  onOtpVerified,
}: UseEsignOtpFlowParams) {
  const { toast, analytics, formatError, legacyApi } = useDocumentActions();
  const format =
    formatError ?? ((error: unknown) => (error instanceof Error ? error.message : String(error)));
  const { t } = useTranslation();
  const isLegacy = legacyDoc !== null;

  const [otpDialogOpen, setOtpDialogOpen] = useState(false);
  const [otpError, setOtpError] = useState('');
  const [otpData, setOtpData] = useState<{
    orderId: string;
    requestId: string;
    orderIdBulk: string;
    token: string;
  } | null>(null);
  const [phase, setPhase] = useState<SigningPhase>('idle');
  const [inFlightOrder, setInFlightOrder] = useState<InFlightOrder | null>(null);
  const [isLegacyMutating, setIsLegacyMutating] = useState(false);
  /**
   * True when the flow was seeded from a document already in IN_PROGRESS_SEND_DOCUMENT
   * and the user has not yet taken any new action. Drives close-without-cancel so users
   * can peek at a resumable order without losing it. Flipped to false as soon as they
   * start a new request.
   */
  const cameFromResumeRef = useRef(false);

  const docSendMutation = useSendEsignDocument(context);
  const docOtpMutation = useRequestEsignOtp();
  const docSignMutation = useVerifyOtpAndSignDoc(context);
  const docCancelMutation = useCancelDocumentEsign(context);

  const isPending = isLegacy
    ? isLegacyMutating
    : docSendMutation.isPending || docOtpMutation.isPending || docSignMutation.isPending;

  const reset = useCallback(() => {
    setOtpDialogOpen(false);
    setOtpData(null);
    setPhase('idle');
    setInFlightOrder(null);
    cameFromResumeRef.current = false;
  }, []);

  /** Resume an order the backend already has, without re-sending the document. */
  const seedResume = useCallback((order: InFlightOrder) => {
    setInFlightOrder(order);
    setPhase('awaiting-otp');
    cameFromResumeRef.current = true;
  }, []);

  const requestOtpAndOpenDialog = useCallback(
    async (order: InFlightOrder) => {
      cameFromResumeRef.current = false;
      let orderIdBulk: string;
      let token: string;

      if (isLegacy) {
        setIsLegacyMutating(true);
        try {
          const otpResult = await legacyApi!.requestOtp(order.orderId);
          orderIdBulk = otpResult.orderIdBulk;
          token = otpResult.token;
        } finally {
          setIsLegacyMutating(false);
        }
      } else {
        try {
          const otpResult = await docOtpMutation.mutateAsync({
            documentId: activeDoc!.id,
            orderId: order.orderId,
          });
          orderIdBulk = otpResult.orderIdBulk;
          token = otpResult.token;
          analytics?.requestSignOtp('SUCCESS');
        } catch (error) {
          analytics?.requestSignOtp('FAIL', error);
          throw error;
        }
      }

      setOtpData({
        orderId: order.orderId,
        requestId: order.requestId,
        orderIdBulk,
        token,
      });
      setOtpError('');
      setOtpDialogOpen(true);
      setPhase('awaiting-verify');
    },
    [isLegacy, legacyApi, docOtpMutation, activeDoc, analytics],
  );

  /** Sends the document for signing and opens the OTP dialog. Errors are toasted. */
  const send = async (signers: DocEsignSignerPosition[]) => {
    let sentOrder: InFlightOrder;
    try {
      if (isLegacy) {
        setIsLegacyMutating(true);
        try {
          sentOrder = await legacyApi!.sendDocument({
            documentId: legacyDoc.id,
            signers,
            documentPassword,
          });
        } finally {
          setIsLegacyMutating(false);
        }
      } else {
        const result = await docSendMutation.mutateAsync({
          documentId: activeDoc!.id,
          signers,
          documentPassword,
        });
        analytics?.sendEsign('SUCCESS');
        sentOrder = {
          orderId: result.orderId,
          requestId: result.requestId,
          orderType: result.orderType,
        };
      }
    } catch (err) {
      if (!isLegacy) analytics?.sendEsign('FAIL', err);
      analytics?.confirmSignature('FAIL', err);
      toast.error(t('documentRepository.legacy.esign.error.generic'), format(err));
      return;
    }

    setInFlightOrder(sentOrder);
    cameFromResumeRef.current = false;

    if (sentOrder.orderType === 'SYSTEM') {
      // System signing is async on the backend (RabbitMQ event triggers the
      // actual sign). No OTP, no follow-up verify call. The eventual callback
      // flips the document to SIGNED via the esign-response consumer.
      setInFlightOrder(null);
      analytics?.confirmSignature('SUCCESS');
      toast.success(t('documentRepository.legacy.esign.success'));
      onSigned();
      return;
    }

    setPhase('awaiting-otp');

    try {
      await requestOtpAndOpenDialog(sentOrder);
    } catch (err) {
      analytics?.confirmSignature('FAIL', err);
      toast.error(t('documentRepository.legacy.esign.error.otpRequestFailed'), format(err));
      // Stay in awaiting-otp so the footer button lets the user retry.
    }
  };

  const requestOtp = async () => {
    if (!inFlightOrder) return;
    try {
      await requestOtpAndOpenDialog(inFlightOrder);
    } catch (err) {
      analytics?.confirmSignature('FAIL', err);
      toast.error(t('documentRepository.legacy.esign.error.otpRequestFailed'), format(err));
    }
  };

  const resumeOtp = () => {
    if (!otpData) return;
    setOtpError('');
    setOtpDialogOpen(true);
  };

  const handleOtpSubmit = async (otpCode: string) => {
    if (!otpData) return;
    if (!isLegacy && !activeDoc) return;

    try {
      if (isLegacy) {
        setIsLegacyMutating(true);
        try {
          await legacyApi!.sign({
            documentId: legacyDoc.id,
            requestId: otpData.requestId,
            orderIdBulk: otpData.orderIdBulk,
            token: otpData.token,
            otpCode,
          });
        } finally {
          setIsLegacyMutating(false);
        }
      } else {
        await docSignMutation.mutateAsync({
          documentId: activeDoc!.id,
          requestId: otpData.requestId,
          orderIdBulk: otpData.orderIdBulk,
          token: otpData.token,
          otpCode,
        });
      }
      analytics?.confirmSignature('SUCCESS');
      setOtpError('');
      setOtpDialogOpen(false);
      setOtpData(null);
      setInFlightOrder(null);
      setPhase('idle');
      toast.success(t('documentRepository.legacy.esign.success'));
      (onOtpVerified ?? onSigned)();
    } catch (err) {
      analytics?.confirmSignature('FAIL', err);
      setOtpError(t('documentRepository.legacy.esign.otp.invalid'));
    }
  };

  const handleOtpResend = async () => {
    if (!otpData) return;
    if (!isLegacy && !activeDoc) return;
    try {
      let orderIdBulk: string;
      let token: string;

      if (isLegacy) {
        const otpResult = await legacyApi!.requestOtp(otpData.orderId);
        orderIdBulk = otpResult.orderIdBulk;
        token = otpResult.token;
      } else {
        const otpResult = await docOtpMutation.mutateAsync({
          documentId: activeDoc!.id,
          orderId: otpData.orderId,
        });
        orderIdBulk = otpResult.orderIdBulk;
        token = otpResult.token;
      }

      setOtpData((prev) => (prev ? { ...prev, orderIdBulk, token } : null));
    } catch {
      toast.error(t('documentRepository.legacy.esign.error.otpResendFailed'));
    }
  };

  /**
   * Cancels the backend order, but only when the user actually engaged the flow
   * this session. Pure resume-and-back without any new request leaves the order
   * intact so the user can resume later from the row menu.
   */
  const cancelIfInFlight = useCallback(() => {
    const hasInFlight = inFlightOrder !== null || otpData !== null;
    if (!hasInFlight || cameFromResumeRef.current) return;
    if (isLegacy) {
      legacyApi!
        .cancel(legacyDoc.id)
        .then(() => analytics?.cancelEsign('SUCCESS'))
        .catch((error) => analytics?.cancelEsign('FAIL', error));
    } else if (activeDoc) {
      docCancelMutation.mutate(activeDoc.id, {
        onSuccess: () => analytics?.cancelEsign('SUCCESS'),
        onError: (error) => analytics?.cancelEsign('FAIL', error),
      });
    }
  }, [
    inFlightOrder,
    otpData,
    isLegacy,
    legacyDoc,
    legacyApi,
    activeDoc,
    docCancelMutation,
    analytics,
  ]);

  const otpDialog: ReactNode = (
    <ESignOtpDialog
      open={otpDialogOpen}
      onOpenChange={setOtpDialogOpen}
      onSubmit={handleOtpSubmit}
      onResend={handleOtpResend}
      isSubmitting={isLegacy ? isLegacyMutating : docSignMutation.isPending}
      errorMessage={otpError}
    />
  );

  return {
    phase,
    inFlightOrder,
    otpData,
    isPending,
    send,
    requestOtp,
    resumeOtp,
    seedResume,
    cancelIfInFlight,
    reset,
    otpDialog,
  };
}
