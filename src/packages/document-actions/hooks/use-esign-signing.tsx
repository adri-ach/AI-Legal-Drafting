import { zodResolver } from '@hookform/resolvers/zod';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Button } from '@business-control-ui/ui';
import { useDocumentActions, type LegacyDocumentLike } from '../context';
import { SignatureBox } from '../components/SignatureBox';
import { ESignSidebar } from '../components/ESignSidebar';
import { esignFormSchema, type ESignFormValues } from '../schemas/esign';

import { useEsignCertificate } from './use-esign-identity';
import { useQuota } from './use-quota';
import { useEsignDraft } from './use-esign-draft';
import { buildEsignSigners, useEsignOtpFlow, type InFlightOrder } from './use-esign-otp-flow';
import { useESignGate } from './use-esign-gate';
import { useLegacyPreview } from './use-legacy-preview';
import { useDocumentView } from './use-document-view';
import { useESignStore } from '../stores/esign-store';
import { usePdfPassword, type PdfPasswordHandler } from './use-pdf-password';
import type { Document, DocumentSignDetail, DocumentContext } from '../types/document';
import type { PdfDimensions } from '../types/esign';
import { SIGN_STATUS } from '../lib/sign-stamp-utils';
import { SPECIMEN_SIZE, toSpecimenSrc } from '../lib/esign-specimen';

function extractResumableOrder(
  detail: DocumentSignDetail | null | undefined,
): InFlightOrder | null {
  if (!detail) return null;
  const orderId = typeof detail.orderId === 'string' ? detail.orderId : null;
  const requestId = typeof detail.requestId === 'string' ? detail.requestId : null;
  if (!orderId || !requestId) return null;
  const orderType = typeof detail.orderType === 'string' ? detail.orderType : '';
  if (orderType === 'SYSTEM') return null;
  return { orderId, requestId, orderType };
}

function buildMinimalDoc(id: string, filename: string): Document {
  return {
    id,
    name: filename,
    document_type: 'general',
    path: '',
    level: 0,
    is_folder: false,
    children_count: 0,
    legal_status: null,
    version_count: 0,
    file_name: filename,
    mime_type: 'application/pdf',
    file_extension: 'pdf',
    upload_type: 'file',
  };
}

type EsignSigningSource =
  | { source: 'legacy'; document: LegacyDocumentLike | null }
  | { source: 'document'; document: Document | null; context: DocumentContext }
  | { source: 'upload'; onUploadedNavigate?: () => void; onUploaded?: (doc: Document) => void };

interface UseEsignSigningParams {
  open: boolean;
  /** Tracks the selected action while processing temporarily disables `open`. */
  actionActive?: boolean;
  moveAfterSuccess?: boolean;
  onOpenChange: (open: boolean) => void;
  /** Fired once signing completes successfully. Hosts that share one preview
   *  across read-only/esign/estamp use this to close the whole modal on success,
   *  whereas onOpenChange(false) only returns to read-only preview (cancel). */
  onSuccess?: (document?: Document) => void;
  /** When provided, used instead of an internally-owned usePdfPassword() instance —
   *  lets a host that shares ONE PDF pane across read-only/esign/estamp (so the
   *  underlying react-pdf Document never remounts) own a single password capture. */
  externalPassword?: { password: string; onPassword: PdfPasswordHandler; reset: () => void };
  /** When provided, the reset-on-close effect keys off this instead of `open`.
   *
   *  Hosts that share one PdfPreviewPane across read-only/esign/estamp switch the
   *  active action by toggling `open` per hook — but react-pdf's <Page> never
   *  remounts on such a switch, so onLoadSuccess won't refire to repopulate
   *  pdfDimensions. If the reset effect fired on every action switch, it would
   *  wipe pdfDimensions (and placements), making "Place Signature" silently render
   *  nothing after switching back. Passing the *dialog* open state here means the
   *  hook only resets when the whole preview closes, so placements/dims survive
   *  esign↔estamp toggles within one session. `open` still gates queries/mutations. */
  modalOpen?: boolean;
  /** `cards`: the sidebar renders bare cards for the preview's module panel. */
  layout?: 'column' | 'cards';
  /** Cards layout: × on the module's card. */
  onCloseModule?: () => void;
}

export function useEsignSigning(params: EsignSigningSource & UseEsignSigningParams) {
  const { open, onOpenChange, onSuccess, externalPassword, layout, onCloseModule } = params;
  const ctx = useDocumentActions();
  const { toast, loading, slots } = ctx;
  // Fall back to `open` for callers (drawers) that don't share a pane and don't
  // care about preserving state across action switches.
  const resetOpen = params.modalOpen ?? open;
  const source = params.source;
  const propDoc = source !== 'upload' ? params.document : null;
  const propContext = source === 'document' ? params.context : undefined;
  const onUploadedNavigate = source === 'upload' ? params.onUploadedNavigate : undefined;
  const onUploaded = source === 'upload' ? params.onUploaded : undefined;

  const { t } = useTranslation();
  const [uploadedDoc, setUploadedDoc] = useState<Document | null>(null);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [otpRemovalOpen, setOtpRemovalOpen] = useState(false);
  const ownPassword = usePdfPassword(() => onOpenChange(false));
  const {
    password: documentPassword,
    onPassword,
    reset: resetPdfPassword,
  } = externalPassword ?? ownPassword;
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const showLoading = useCallback((text?: string) => loading?.show(text), [loading]);
  const hideLoading = useCallback(() => loading?.hide(), [loading]);

  const reset = useESignStore((s) => s.reset);
  const positions = useESignStore((s) => s.positions);
  const currentPage = useESignStore((s) => s.currentPage);
  const setCurrentPage = useESignStore((s) => s.setCurrentPage);
  const updatePosition = useESignStore((s) => s.updatePosition);
  const removePosition = useESignStore((s) => s.removePosition);
  const setPdfDimensions = useESignStore((s) => s.setPdfDimensions);
  const rescalePositions = useESignStore((s) => s.rescalePositions);
  const pdfDimensions = useESignStore((s) => s.pdfDimensions);
  const getAllPositions = useESignStore((s) => s.getAllPositions);

  const isLegacy = source === 'legacy';
  const legacyDoc: LegacyDocumentLike | null = isLegacy
    ? (propDoc as LegacyDocumentLike | null)
    : null;
  const activeDoc: Document | null =
    source === 'upload' ? uploadedDoc : source === 'document' ? (propDoc as Document | null) : null;

  const effectiveContext: DocumentContext =
    source === 'upload'
      ? { document_type: 'general' }
      : source === 'document'
        ? (propContext ?? { document_type: 'legal' })
        : { document_type: 'legal' };

  // API hooks — choose set based on source
  const { data: certData, isPending: isCertificatePending } = useEsignCertificate(open);
  const isKycVerified = certData?.data != null;
  const { eSignatureRemaining, pricingModel } = useQuota();
  const isQuotaEmpty = pricingModel === 'subscription' && eSignatureRemaining === 0;

  // Legacy preview — only for source='legacy'. Upload uses the local file blob directly.
  const {
    data: legacyPdfData,
    isLoading: isLegacyPdfLoading,
    error: legacyPdfError,
  } = useLegacyPreview(
    legacyDoc?.id,
    legacyDoc?.filename ?? '',
    isLegacy && open && legacyDoc != null,
  );

  const uploadPdfBlob = source === 'upload' ? uploadedFile : null;

  // Unified document preview (uses URL context automatically via useDocumentView hook)
  const unifiedDoc = source === 'document' ? (propDoc as Document | null) : null;
  const {
    objectUrl: unifiedObjectUrl,
    blob: unifiedBlob,
    isLoading: isUnifiedPdfLoading,
  } = useDocumentView(
    unifiedDoc?.id,
    source === 'document' && open && propDoc != null,
    effectiveContext,
  );

  const pdfObjectUrl =
    source === 'upload'
      ? null
      : isLegacy
        ? legacyPdfData
          ? URL.createObjectURL(legacyPdfData)
          : null
        : unifiedObjectUrl;
  const isPdfLoading =
    source === 'upload' ? false : isLegacy ? isLegacyPdfLoading : isUnifiedPdfLoading;
  const previewData = source === 'upload' ? uploadPdfBlob : isLegacy ? legacyPdfData : unifiedBlob;
  const hasPreviewData =
    source === 'upload' ? !!uploadPdfBlob : isLegacy ? !!previewData : !!pdfObjectUrl;

  const methods = useForm<ESignFormValues>({
    resolver: zodResolver(esignFormSchema),
    defaultValues: { location: '' },
  });

  const draftId = legacyDoc?.id ?? activeDoc?.id ?? null;
  const documentDraftId =
    draftId == null
      ? null
      : JSON.stringify([isLegacy ? 'legacy' : effectiveContext.document_type, draftId]);
  const {
    step,
    setStep,
    clear: clearDraft,
    restartCompleted,
  } = useEsignDraft({
    id: documentDraftId,
    urlDocumentId: draftId == null ? null : String(draftId),
    scope: JSON.stringify([ctx.actor?.userId, ctx.actor?.companyId]),
    open: resetOpen && ctx.actor?.userId != null && ctx.actor?.companyId != null,
    methods,
  });

  const specimen = toSpecimenSrc(certData?.data?.base64Speciment);
  const specimenDimensions = specimen ? SPECIMEN_SIZE : { width: 0, height: 0 };

  const completeSigning = useCallback(() => {
    setOtpRemovalOpen(false);
    clearDraft();
    onUploadedNavigate?.();
    if (onSuccess) onSuccess(activeDoc ?? undefined);
    else onOpenChange(false);
  }, [clearDraft, onUploadedNavigate, onSuccess, activeDoc, onOpenChange]);

  const otpFlow = useEsignOtpFlow({
    legacyDoc,
    activeDoc,
    context: effectiveContext,
    documentPassword,
    onSigned: completeSigning,
    onOtpVerified: slots?.otpRemovalDialog ? () => setOtpRemovalOpen(true) : undefined,
  });
  const { reset: resetOtpFlow, seedResume } = otpFlow;
  const signingPhase = otpFlow.phase;
  const isAnyPending = otpFlow.isPending || otpRemovalOpen;

  useEffect(() => {
    if (!resetOpen) {
      reset();
      setUploadedDoc(null);
      setUploadedFile(null);
      setOtpRemovalOpen(false);
      resetOtpFlow();
      resetPdfPassword();
    }
  }, [resetOpen, reset, methods, resetPdfPassword, resetOtpFlow]);

  const actionActive = params.actionActive ?? open;
  useEffect(() => {
    if (actionActive && restartCompleted()) resetOtpFlow();
  }, [actionActive, restartCompleted, resetOtpFlow]);

  const previousDraftIdRef = useRef(documentDraftId);
  useEffect(() => {
    if (previousDraftIdRef.current === documentDraftId) return;
    previousDraftIdRef.current = documentDraftId;
    resetOtpFlow();
    resetPdfPassword();
  }, [documentDraftId, resetOtpFlow, resetPdfPassword]);

  // Resume-detection: when opening for a unified document already in
  // IN_PROGRESS_SEND_DOCUMENT, seed inFlightOrder from sign_detail so the user
  // can re-request OTP without re-sending the document.
  const unifiedDocForResume = source === 'document' ? (propDoc as Document | null) : null;
  const unifiedDocId = unifiedDocForResume?.id;
  useEffect(() => {
    if (!open) return;
    if (source !== 'document') return;
    if (!unifiedDocForResume) return;
    if (unifiedDocForResume.sign_status !== SIGN_STATUS.IN_PROGRESS_SEND_DOCUMENT) return;
    const resumable = extractResumableOrder(unifiedDocForResume.sign_detail);
    if (!resumable) return;
    seedResume(resumable);
  }, [open, source, unifiedDocId, unifiedDocForResume, seedResume]);

  useEffect(() => {
    if (isLegacy && legacyPdfError && legacyDoc) {
      toast.error(t('documentRepository.legacy.uploadSlot.previewFailed'));
    }
  }, [legacyPdfError, isLegacy, legacyDoc, t, toast]);

  const handleDocUploaded = useCallback(
    (result: { id: string; filename: string; file: File }) => {
      const doc = buildMinimalDoc(result.id, result.filename);
      setUploadedDoc(doc);
      setUploadedFile(result.file);
      onUploaded?.(doc);
    },
    [onUploaded],
  );

  const handleDocCleared = useCallback(() => {
    setUploadedDoc(null);
    setUploadedFile(null);
  }, []);

  const handleDimensionsChange = useCallback(
    (dims: PdfDimensions) => {
      const previous = useESignStore.getState().pdfDimensions;
      if (previous && previous.displayWidth !== dims.displayWidth) {
        rescalePositions(dims.displayWidth / previous.displayWidth);
      }
      setPdfDimensions(dims);
    },
    [setPdfDimensions, rescalePositions],
  );

  const handleScaleChange = useCallback(
    (nextScale: number, prevScale: number) => rescalePositions(nextScale / prevScale),
    [rescalePositions],
  );

  const handleApply = methods.handleSubmit(async () => {
    if (isLegacy && !legacyDoc) return;
    if (!isLegacy && !activeDoc) return;
    const allPositions = getAllPositions();

    if (allPositions.length === 0) {
      toast.error(t('documentRepository.legacy.esign.validation.noPositions'));
      return;
    }

    const signers = buildEsignSigners(methods.getValues('location'));

    showLoading(t('common.loading.signingDocument'));
    try {
      await otpFlow.send(signers);
    } finally {
      hideLoading();
    }
  });

  const handleClose = useCallback(
    (nextOpen: boolean) => {
      if (!nextOpen) otpFlow.cancelIfInFlight();
      onOpenChange(nextOpen);
    },
    [otpFlow.cancelIfInFlight, onOpenChange], // eslint-disable-line react-hooks/exhaustive-deps
  );

  const awaitingUpload = source === 'upload' && !uploadedDoc;

  const uploadDropzone = awaitingUpload
    ? slots?.uploadSlot?.({
        variant: 'dropzone',
        onUploaded: handleDocUploaded,
        onCleared: handleDocCleared,
      })
    : null;

  const uploadSlotNode =
    source === 'upload' && !uploadDropzone
      ? slots?.uploadSlot?.({ onUploaded: handleDocUploaded, onCleared: handleDocCleared })
      : undefined;

  const currentStep = signingPhase === 'idle' ? step : 'details';
  const isDetailsComplete = esignFormSchema.safeParse(methods.watch()).success;

  const primaryAction = (() => {
    if (currentStep === 'place') {
      return {
        label: t('documentRepository.legacy.estamp.continue'),
        onClick: () => {
          ctx.analytics?.funnelAction?.('esign', 'continue', { step: 'place' });
          setStep('details');
        },
        disabled:
          isAnyPending ||
          !isKycVerified ||
          positions.length === 0 ||
          isQuotaEmpty ||
          awaitingUpload,
      };
    }
    if (signingPhase === 'awaiting-otp') {
      return {
        label: t('documentRepository.legacy.esign.requestOtpButton'),
        onClick: otpFlow.requestOtp,
        disabled: isAnyPending || !otpFlow.inFlightOrder || !isKycVerified,
      };
    }
    if (signingPhase === 'awaiting-verify') {
      return {
        label: t('documentRepository.legacy.esign.resumeOtpButton'),
        onClick: otpFlow.resumeOtp,
        disabled: isAnyPending || !otpFlow.otpData,
      };
    }
    return {
      label: t('documentRepository.legacy.esign.applyButton'),
      onClick: handleApply,
      disabled:
        isAnyPending ||
        !isDetailsComplete ||
        !isKycVerified ||
        positions.length === 0 ||
        isQuotaEmpty ||
        awaitingUpload,
    };
  })();

  const footer: ReactNode = (
    <div className="ml-auto flex items-center gap-2">
      <Button
        type="button"
        variant="outline-secondary"
        size="md"
        onClick={() => {
          if (signingPhase === 'idle') {
            ctx.analytics?.funnelAction?.('esign', 'previous', { step: 'details' });
            setStep('place');
          } else handleClose(false);
        }}
        disabled={isAnyPending}
        className={currentStep === 'place' ? 'hidden' : undefined}
      >
        {t(
          signingPhase === 'idle'
            ? 'documentRepository.legacy.estamp.previous'
            : 'documentRepository.legacy.esign.cancelButton',
        )}
      </Button>
      <Button
        type="button"
        variant="primary"
        size="md"
        onClick={primaryAction.onClick}
        disabled={primaryAction.disabled}
      >
        {primaryAction.label}
      </Button>
    </div>
  );

  const isLoadingState = isPdfLoading || !hasPreviewData || isCertificatePending;

  // Panel layout: the same KYC → credit gate as the guided e-Meterai sign step.
  const gate = useESignGate(open);
  const signGate = {
    gate: gate.gate,
    creditCount: gate.creditCount,
    payAsYouGo: gate.payAsYouGo,
    placementLocked: signingPhase !== 'idle',
  };

  const sidebarColumn: ReactNode = awaitingUpload ? (
    <FormProvider {...methods}>
      <ESignSidebar
        step={currentStep}
        moveAfterSuccess={params.moveAfterSuccess}
        specimenWidth={specimenDimensions.width}
        specimenHeight={specimenDimensions.height}
        getScrollTop={() => scrollContainerRef.current?.scrollTop ?? 0}
        uploadSlot={uploadSlotNode}
        layout={layout}
        onCloseModule={onCloseModule}
        signGate={signGate}
        disablePlacement
      />
    </FormProvider>
  ) : isLoadingState ? null : (
    <FormProvider {...methods}>
      <ESignSidebar
        step={currentStep}
        moveAfterSuccess={params.moveAfterSuccess}
        specimenWidth={specimenDimensions.width}
        specimenHeight={specimenDimensions.height}
        getScrollTop={() => scrollContainerRef.current?.scrollTop ?? 0}
        uploadSlot={uploadSlotNode}
        layout={layout}
        onCloseModule={onCloseModule}
        signGate={signGate}
        disablePlacement={signingPhase !== 'idle'}
        signDocumentId={
          isLegacy
            ? legacyDoc
              ? String(legacyDoc.id)
              : undefined
            : activeDoc && source === 'document'
              ? String(activeDoc.id)
              : undefined
        }
        signSource={isLegacy ? 'legacy' : source === 'document' ? 'document' : undefined}
      />
    </FormProvider>
  );

  const pagePositions = positions.filter((p) => p.page === currentPage);
  const overlay: ReactNode = pdfDimensions
    ? pagePositions.map((pos) => (
        <SignatureBox
          key={pos.id}
          position={pos}
          specimen={specimen}
          bounds={{ width: pdfDimensions.displayWidth, height: pdfDimensions.displayHeight }}
          onPositionChange={updatePosition}
          onDelete={removePosition}
        />
      ))
    : null;

  return {
    step: signingPhase === 'idle' ? step : 'otp',
    sidebarColumn,
    footer,
    otpDialog: (
      <>
        {otpFlow.otpDialog}
        {otpRemovalOpen && slots?.otpRemovalDialog?.({ onContinue: completeSigning })}
      </>
    ),
    handleClose,
    awaitingUpload,
    uploadDropzone,
    isLoadingState,
    previewData,
    scrollContainerRef,
    currentPage,
    onPageChange: setCurrentPage,
    overlay,
    onDimensionsChange: handleDimensionsChange,
    onScaleChange: handleScaleChange,
    onPassword,
  };
}
