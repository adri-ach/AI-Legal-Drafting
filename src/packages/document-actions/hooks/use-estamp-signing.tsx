import { zodResolver } from '@hookform/resolvers/zod';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Button } from '@business-control-ui/ui';
import { useDocumentActions, type LegacyDocumentLike } from '../context';
import { EStampSidebar } from '../components/EStampSidebar';
import { GUIDED_STEP_ORDER } from '../lib/guided-steps';
import { StampPlacement } from '../components/StampPlacement';
import { SignatureBox } from '../components/SignatureBox';
import { stampFormSchema, type StampFormSchemaValues } from '../schemas/estamp';

import { useSubmitDocumentEstamp } from './use-document-sign-stamp';
import { useLegacyPreview } from './use-legacy-preview';
import { useDocumentView } from './use-document-view';
import { usePdfPassword, type PdfPasswordHandler } from './use-pdf-password';
import { useEStampStore } from '../stores/estamp-store';
import { useESignStore } from '../stores/esign-store';
import { SPECIMEN_SIZE } from '../lib/esign-specimen';
import { buildEsignSigners, useEsignOtpFlow } from './use-esign-otp-flow';
import { useESignGate } from './use-esign-gate';
import { displayToPageDetail } from '../lib/estamp-geometry';
import { useQuota } from './use-quota';
import { useEstampDraft } from './use-estamp-draft';
import { fetchDocumentDetail } from '../api/document-view-api';
import { STAMP_STATUS } from '../lib/sign-stamp-utils';
import type { Document, DocumentContext } from '../types/document';
import type { PdfDimensions } from '../types/esign';

const T_PREFIX = 'documentRepository.legacy.estamp';
const STAMP_POLL_INTERVAL_MS = 2000;
const STAMP_WAIT_TIMEOUT_MS = 120_000;

const DEFAULT_VALUES: StampFormSchemaValues = {
  documentType: '',
  documentName: '',
  documentNumber: '',
  documentDate: '',
  identityType: '',
  identityNumber: '',
  identityName: '',
  location: '',
};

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

type EstampSigningSource =
  | { source: 'legacy'; document: LegacyDocumentLike | null }
  | { source: 'document'; document: Document | null; context: DocumentContext }
  | { source: 'upload'; onUploadedNavigate?: () => void; onUploaded?: (doc: Document) => void };

interface UseEstampSigningParams {
  moveAfterSuccess?: boolean;
  open: boolean;
  /** Tracks the selected action while processing temporarily disables `open`. */
  actionActive?: boolean;
  onOpenChange: (open: boolean) => void;
  /** Fired once stamping completes successfully. Hosts that share one preview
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
   *  wipe pdfDimensions (and placements), making "Place e-meterai" silently render
   *  nothing after switching back. Passing the *dialog* open state here means the
   *  hook only resets when the whole preview closes, so placements/dims survive
   *  esign↔estamp toggles within one session. `open` still gates queries/mutations. */
  modalOpen?: boolean;
  /** `cards`: the sidebar renders bare cards for the preview's module panel. */
  layout?: 'column' | 'cards';
  /** Cards layout: × on the module's card. */
  onCloseModule?: () => void;
  /** Guided "Add e-Meterai" flow: the sidebar and footer walk through
   *  fill-details → place-stamp instead of showing everything at once. */
  guided?: boolean;
  /** Guided flow: every file queued for stamping, listed under "Documents to
   *  stamp". The active one is the hook's current document. */
  documents?: EstampQueuedDocument[];
  onSelectDocument?: (id: string) => void;
  onRemoveDocument?: (id: string) => void;
  /** Guided flow: files dropped on the dropzone or added via "Add more document".
   *  When set, uploads accept several files and the host owns the list. */
  onDocumentsAdded?: (docs: Document[]) => void;
}

export interface EstampQueuedDocument {
  id: string;
  name: string;
  /** Guided flow: set by the hook for a not-active file that still has no stamp placed. */
  incomplete?: boolean;
}

export function useEstampSigning(params: EstampSigningSource & UseEstampSigningParams) {
  const {
    open,
    onOpenChange,
    onSuccess,
    externalPassword,
    guided = false,
    layout,
    onCloseModule,
  } = params;
  const ctx = useDocumentActions();
  const { toast, analytics, formatError, loading, legacyApi } = ctx;
  const format =
    formatError ?? ((error: unknown) => (error instanceof Error ? error.message : String(error)));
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
  const [isLegacySubmitting, setIsLegacySubmitting] = useState(false);
  const [revealDetails, setRevealDetails] = useState(0);
  /** Guided flow: the document already stamped in this session (stamping is final). */
  const [stampedDocId, setStampedDocId] = useState<string | number | null>(null);
  /** Guided e-Sign step: false shows the "add e-Sign?" offer, true the e-Sign card. */
  const [signChosen, setSignChosen] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const ownPassword = usePdfPassword(() => onOpenChange(false));
  const {
    password: documentPassword,
    onPassword,
    reset: resetPdfPassword,
  } = externalPassword ?? ownPassword;

  const showLoading = useCallback((text?: string) => loading?.show(text), [loading]);
  const hideLoading = useCallback(() => loading?.hide(), [loading]);

  const reset = useEStampStore((s) => s.reset);
  const positions = useEStampStore((s) => s.positions);
  const currentPage = useEStampStore((s) => s.currentPage);
  const setCurrentPage = useEStampStore((s) => s.setCurrentPage);
  const updatePosition = useEStampStore((s) => s.updatePosition);
  const removePosition = useEStampStore((s) => s.removePosition);
  const setPdfDimensions = useEStampStore((s) => s.setPdfDimensions);
  const rescalePositions = useEStampStore((s) => s.rescalePositions);
  const pdfDimensions = useEStampStore((s) => s.pdfDimensions);
  const getAllPositions = useEStampStore((s) => s.getAllPositions);

  const { eMeteraiRemaining } = useQuota();

  // Guided flow's optional e-Sign step. Its PDF dims and zoom rescale reach the
  // e-Sign store through the shared preview pane, which feeds both stores.
  const signGate = useESignGate(open && guided);
  const signPositions = useESignStore((s) => s.positions);
  const addSignPosition = useESignStore((s) => s.addPosition);
  const updateSignPosition = useESignStore((s) => s.updatePosition);
  const removeSignPosition = useESignStore((s) => s.removePosition);
  const resetSign = useESignStore((s) => s.reset);

  const isLegacy = source === 'legacy';
  const legacyDoc: LegacyDocumentLike | null = isLegacy ? (propDoc as LegacyDocumentLike) : null;
  const activeDoc: Document | null =
    source === 'upload' ? uploadedDoc : source === 'document' ? (propDoc as Document) : null;

  const effectiveContext: DocumentContext =
    source === 'upload'
      ? { document_type: 'general' }
      : source === 'document'
        ? (propContext ?? { document_type: 'legal' })
        : { document_type: 'legal' };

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

  // Unified document preview
  const unifiedDoc = source === 'document' ? (propDoc as Document) : null;
  const {
    objectUrl: unifiedObjectUrl,
    blob: unifiedBlob,
    isLoading: isUnifiedPdfLoading,
  } = useDocumentView(unifiedDoc?.id, source === 'document' && open, effectiveContext);

  const isPdfLoading =
    source === 'upload' ? false : isLegacy ? isLegacyPdfLoading : isUnifiedPdfLoading;
  const hasPdfData =
    source === 'upload' ? !!uploadPdfBlob : isLegacy ? !!legacyPdfData : !!unifiedObjectUrl;
  const previewData = source === 'upload' ? uploadPdfBlob : isLegacy ? legacyPdfData : unifiedBlob;

  const methods = useForm<StampFormSchemaValues>({
    resolver: zodResolver(stampFormSchema),
    defaultValues: DEFAULT_VALUES,
  });

  const activeDocId = activeDoc?.id ?? null;
  const draftId = legacyDoc?.id ?? activeDocId;
  const draftScope = JSON.stringify([ctx.actor?.userId, ctx.actor?.companyId]);
  const documentDraftId =
    draftId == null
      ? null
      : JSON.stringify([isLegacy ? 'legacy' : effectiveContext.document_type, draftId]);
  const {
    step: guidedStep,
    setStep: setGuidedStep,
    clear: clearDraft,
    restartCompleted,
    hasPlacements,
  } = useEstampDraft({
    id: documentDraftId,
    urlDocumentId: draftId == null ? null : String(draftId),
    scope: draftScope,
    open: resetOpen && ctx.actor?.userId != null && ctx.actor?.companyId != null,
    methods,
    defaults: DEFAULT_VALUES,
  });

  // Unified document mutation
  const docSubmitMutation = useSubmitDocumentEstamp(effectiveContext);

  const closeOnSuccess = () => {
    if (source === 'upload') onUploadedNavigate?.();
    if (onSuccess) onSuccess(activeDoc ?? undefined);
    else onOpenChange(false);
  };

  // Guided flow: after the stamp, step 3 picks where the file lives (when the host
  // offers destinations). e-Sign comes last and is optional.
  const hasSaveStep = guided && !params.moveAfterSuccess && !isLegacy && !!ctx.saveDestination;
  const [saveTarget, setSaveTarget] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  /** Saves the stamped document to the chosen destination. Toasts; true once saved. */
  const saveDocument = async (): Promise<boolean> => {
    if (!ctx.saveDestination || !activeDoc) return false;
    setIsSaving(true);
    showLoading();
    try {
      await ctx.saveDestination.save({
        documentId: activeDoc.id,
        context: effectiveContext,
        destinationId: saveTarget,
      });
      analytics?.funnelAction?.('estamp', 'save_destination', { status: 'SUCCESS', step: 'save' });
      toast.success(t(`${T_PREFIX}.save.success`));
      return true;
    } catch (error) {
      analytics?.funnelAction?.('estamp', 'save_destination', { status: 'FAIL', step: 'save' });
      toast.error(t(`${T_PREFIX}.save.error`), format(error));
      return false;
    } finally {
      hideLoading();
      setIsSaving(false);
    }
  };

  const otpFlow = useEsignOtpFlow({
    legacyDoc,
    activeDoc,
    context: effectiveContext,
    documentPassword,
    onSigned: closeOnSuccess,
  });
  const { reset: resetOtpFlow } = otpFlow;
  // Closing the modal mid-signing drops the backend order, as the e-Sign action does.
  const cancelSignRef = useRef(otpFlow.cancelIfInFlight);
  cancelSignRef.current = otpFlow.cancelIfInFlight;

  useEffect(() => {
    if (!resetOpen) {
      if (guided) {
        cancelSignRef.current();
        resetSign();
        resetOtpFlow();
        setStampedDocId(null);
        setSignChosen(false);
      }
      reset();
      setUploadedDoc(null);
      setUploadedFile(null);
      setSaveTarget(null);
      resetPdfPassword();
    }
  }, [
    resetOpen,
    guided,
    reset,
    resetSign,
    resetOtpFlow,
    methods,
    resetPdfPassword,
    setStampedDocId,
    setSignChosen,
    setSaveTarget,
  ]);

  const actionActive = params.actionActive ?? open;
  useEffect(() => {
    if (!actionActive || !restartCompleted()) return;
    setStampedDocId(null);
    setSignChosen(false);
    setSaveTarget(null);
    resetSign();
    resetOtpFlow();
  }, [
    actionActive,
    restartCompleted,
    resetSign,
    resetOtpFlow,
    setStampedDocId,
    setSignChosen,
    setSaveTarget,
  ]);

  const previousDraftIdRef = useRef(documentDraftId);
  useEffect(() => {
    if (previousDraftIdRef.current === documentDraftId) return;
    previousDraftIdRef.current = documentDraftId;
    if (!guided) return;
    resetSign();
    setSignChosen(false);
    resetPdfPassword();
  }, [documentDraftId, guided, resetSign, resetPdfPassword, setSignChosen]);

  useEffect(() => {
    if (isLegacy && legacyPdfError && legacyDoc) {
      toast.error(t('documentRepository.legacy.uploadSlot.previewFailed'));
    }
  }, [legacyPdfError, isLegacy, legacyDoc, t, toast]);

  const handleDimensionsChange = useCallback(
    (dims: PdfDimensions) => {
      const previous = useEStampStore.getState().pdfDimensions;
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

  /** Stamps the active document. Toasts the outcome; true once it is stamped. */
  const submitStamp = async (data: StampFormSchemaValues): Promise<boolean> => {
    const stampPositions = getAllPositions();
    const dims = useEStampStore.getState().pdfDimensions;
    if (!dims) return false;

    showLoading(t('common.loading.stampingDocument'));
    try {
      if (isLegacy && legacyDoc) {
        const currentDoc = legacyDoc;
        const pageDetails = stampPositions.map((pos) => displayToPageDetail(pos, dims));

        setIsLegacySubmitting(true);
        try {
          await legacyApi!.submitStamp({
            documentId: currentDoc.id,
            documentType: data.documentType,
            documentNumber: data.documentNumber,
            documentDate: data.documentDate,
            identityType: data.identityType,
            identityNumber: data.identityNumber,
            identityName: data.identityName,
            location: data.location,
            documentName: data.documentName,
            documentPassword,
            pageDetails,
          });
          clearDraft();
          analytics?.confirmStamp('SUCCESS');
          toast.success(t(`${T_PREFIX}.success`));
          return true;
        } catch (error) {
          analytics?.confirmStamp('FAIL', error);
          toast.error(t(`${T_PREFIX}.error`), format(error));
          return false;
        } finally {
          setIsLegacySubmitting(false);
        }
      } else {
        const targetDoc = activeDoc;
        if (!targetDoc) return false;

        const xRatio = dims.originalWidth / dims.displayWidth;
        const yRatio = dims.originalHeight / dims.displayHeight;

        const pageDetails = stampPositions.map((pos) => ({
          pageNumber: pos.page,
          llx: Math.round(pos.x * xRatio),
          lly: Math.round((dims.displayHeight - (pos.y + pos.height)) * yRatio),
          urx: Math.round((pos.x + pos.width) * xRatio),
          ury: Math.round((dims.displayHeight - pos.y) * yRatio),
        }));

        try {
          await docSubmitMutation.mutateAsync({
            documentId: targetDoc.id,
            payload: {
              identityType: data.identityType,
              identityNumber: data.identityNumber,
              identityName: data.identityName,
              documentName: data.documentName,
              documentDate: data.documentDate,
              documentType: data.documentType,
              documentNumber: data.documentNumber,
              location: data.location,
              pageDetails,
              documentPassword,
            },
          });
          clearDraft();
          analytics?.confirmStamp('SUCCESS');
          toast.success(t(`${T_PREFIX}.success`));
          return true;
        } catch (error) {
          analytics?.confirmStamp('FAIL', error);
          toast.error(t(`${T_PREFIX}.error`), format(error));
          return false;
        }
      }
    } finally {
      hideLoading();
    }
  };

  /**
   * Stamping finishes in the background; the e-Sign API rejects a document whose
   * stamp is still `IN_PROGRESS`. Polls until it settles. Toasts and returns false
   * when the stamp was rejected or never settled.
   */
  const waitForStamp = async (documentId: string): Promise<boolean> => {
    const deadline = Date.now() + STAMP_WAIT_TIMEOUT_MS;
    while (Date.now() < deadline) {
      try {
        const doc = await fetchDocumentDetail(ctx.documentApi, documentId, effectiveContext);
        if (doc.stamp_status === STAMP_STATUS.REJECTED) {
          toast.error(t(`${T_PREFIX}.error`));
          return false;
        }
        if (doc.stamp_status !== STAMP_STATUS.IN_PROGRESS) return true;
      } catch {
        // Transient fetch failure: keep polling until the deadline.
      }
      await new Promise((resolve) => setTimeout(resolve, STAMP_POLL_INTERVAL_MS));
    }
    toast.error(t(`${T_PREFIX}.esign.stampStillProcessing`));
    return false;
  };

  const isStampDone =
    (stampedDocId !== null && stampedDocId === (legacyDoc?.id ?? activeDocId)) ||
    activeDoc?.stamp_status === STAMP_STATUS.STAMPED ||
    activeDoc?.stamp_status === STAMP_STATUS.IN_PROGRESS;

  /**
   * Non-guided "Apply": stamps and closes. The guided flow uses
   * `handleApplyAndSave` and offers e-Sign afterwards instead.
   */
  const handleSubmit = methods.handleSubmit(async (data) => {
    if (isLegacy && !legacyDoc) return;

    if (getAllPositions().length === 0) {
      toast.error(t(`${T_PREFIX}.validation.noStampPlaced`));
      return;
    }

    if (await submitStamp(data)) closeOnSuccess();
  });

  /**
   * Guided "Apply & Save" (or "Apply" without a save step): stamps, saves to the
   * chosen destination, then moves to the optional e-Sign offer. A retry after a
   * failed save doesn't stamp again.
   */
  const handleApplyAndSave = methods.handleSubmit(async (data) => {
    if (isLegacy && !legacyDoc) return;

    if (!isStampDone) {
      if (getAllPositions().length === 0) {
        toast.error(t(`${T_PREFIX}.validation.noStampPlaced`));
        return;
      }
      if (!(await submitStamp(data))) return;
      setStampedDocId(legacyDoc?.id ?? activeDoc!.id);
    }

    if (params.moveAfterSuccess) {
      closeOnSuccess();
      return;
    }
    if (hasSaveStep && !(await saveDocument())) return;
    setSignChosen(false);
    setGuidedStep('sign');
  });

  /**
   * Guided "Sign Document": sends the stamped document for e-Sign. Stamping comes
   * first because changing a signed PDF would invalidate its signature.
   */
  const handleSignDocument = methods.handleSubmit(async (data) => {
    if (useESignStore.getState().positions.length === 0) {
      toast.error(t('documentRepository.legacy.esign.validation.noPositions'));
      return;
    }

    showLoading(t('common.loading.signingDocument'));
    try {
      if (!isLegacy && activeDoc && !(await waitForStamp(activeDoc.id))) return;
      await otpFlow.send(buildEsignSigners(data.location));
    } finally {
      hideLoading();
    }
  });

  /** Guided e-Sign step: the stamped (and saved) document is done without a signature. */
  const handleSkipSign = () => {
    analytics?.funnelAction?.('esign', 'skip_esign', { step: 'sign' });
    otpFlow.cancelIfInFlight();
    resetSign();
    closeOnSuccess();
  };

  const handleClose = useCallback(
    (nextOpen: boolean) => {
      onOpenChange(nextOpen);
    },
    [onOpenChange],
  );

  const isSubmitting =
    (isLegacy ? isLegacySubmitting : docSubmitMutation.isPending) || otpFlow.isPending || isSaving;
  /** e-Sign sent: signatures are final until signing finishes or is cancelled. */
  const isSigningLocked = otpFlow.phase !== 'idle';
  /** Stamped (or signing): this document can't be swapped out or removed any more. */
  const isDocumentLocked = isStampDone || isSigningLocked;
  const awaitingUpload = source === 'upload' && !uploadedDoc;

  const isApplyDisabled =
    isSubmitting ||
    positions.length === 0 ||
    (eMeteraiRemaining === 0 && !isStampDone) ||
    awaitingUpload;

  // Checked silently so Continue stays disabled without flashing errors on untouched fields.
  const isDetailsComplete = stampFormSchema.safeParse(methods.watch()).success;

  const handleContinue = async (next: () => void) => {
    if (await methods.trigger()) next();
    else setRevealDetails((n) => n + 1);
  };

  const { documents, onSelectDocument, onRemoveDocument, onDocumentsAdded } = params;

  const handleUploadedMany = (results: { id: string; filename: string; file: File }[]) => {
    if (results.length > 0)
      onDocumentsAdded?.(results.map((r) => buildMinimalDoc(r.id, r.filename)));
  };

  const applyButton = (
    <Button
      type="button"
      variant="primary"
      size="md"
      onClick={() => void handleContinue(() => void handleSubmit())}
      disabled={isApplyDisabled || !isDetailsComplete}
    >
      {t(`${T_PREFIX}.applyButton`)}
    </Button>
  );

  const guidedButton = (label: string, onClick: () => void, disabled: boolean) => (
    <Button
      type="button"
      variant="primary"
      size="md"
      className="px-5 text-base"
      onClick={onClick}
      disabled={disabled}
    >
      {label}
    </Button>
  );

  const applyAndSaveButton = guidedButton(
    t(hasSaveStep ? `${T_PREFIX}.applyAndSave` : `${T_PREFIX}.applyButton`),
    () => void handleApplyAndSave(),
    isApplyDisabled,
  );

  // e-Sign step: the offer, then "Sign Document" — whose OTP buttons take over
  // once the document has been sent.
  const signStepAction: ReactNode = !signChosen
    ? guidedButton(
        t(`${T_PREFIX}.esign.addAction`),
        () => {
          analytics?.flowEntry?.('esign', 'doc_preview_panel');
          setSignChosen(true);
        },
        false,
      )
    : otpFlow.phase === 'awaiting-otp'
      ? guidedButton(
          t('documentRepository.legacy.esign.requestOtpButton'),
          otpFlow.requestOtp,
          isSubmitting || !otpFlow.inFlightOrder,
        )
      : otpFlow.phase === 'awaiting-verify'
        ? guidedButton(
            t('documentRepository.legacy.esign.resumeOtpButton'),
            otpFlow.resumeOtp,
            isSubmitting || !otpFlow.otpData,
          )
        : guidedButton(
            t(`${T_PREFIX}.esign.signAction`),
            () => void handleSignDocument(),
            isSubmitting || signPositions.length === 0 || signGate.gate !== 'ready',
          );

  const footer: ReactNode = guided ? (
    <div className="ml-auto flex items-center gap-2">
      {guidedStep === 'sign' && (
        <Button
          type="button"
          variant="outline-secondary"
          size="md"
          onClick={handleSkipSign}
          disabled={otpFlow.isPending}
          className="px-5 text-base"
        >
          {t(`${T_PREFIX}.esign.skip`)}
        </Button>
      )}
      {guidedStep === 'place'
        ? guidedButton(
            t(`${T_PREFIX}.continue`),
            () => {
              analytics?.funnelAction?.('estamp', 'continue', { step: 'place' });
              setGuidedStep('details');
            },
            isApplyDisabled,
          )
        : guidedStep === 'details'
          ? hasSaveStep
            ? guidedButton(
                t(`${T_PREFIX}.continue`),
                () => {
                  analytics?.funnelAction?.('estamp', 'continue', { step: 'details' });
                  void handleContinue(() => setGuidedStep('save'));
                },
                isApplyDisabled || !isDetailsComplete,
              )
            : guidedButton(
                t(`${T_PREFIX}.continue`),
                () => {
                  analytics?.funnelAction?.('estamp', 'continue', { step: 'details' });
                  void handleContinue(() => void handleApplyAndSave());
                },
                isApplyDisabled || !isDetailsComplete,
              )
          : guidedStep === 'save'
            ? applyAndSaveButton
            : signStepAction}
    </div>
  ) : (
    <div className="ml-auto flex items-center gap-2">
      <Button
        type="button"
        variant="outline-secondary"
        size="md"
        onClick={() => {
          analytics?.funnelAction?.('estamp', 'previous', { step: 'details' });
          setGuidedStep('place');
        }}
        disabled={isSubmitting}
        className={guidedStep === 'place' ? 'hidden' : undefined}
      >
        {t(`${T_PREFIX}.previous`)}
      </Button>
      {guidedStep === 'place'
        ? guidedButton(
            t(`${T_PREFIX}.continue`),
            () => {
              analytics?.funnelAction?.('estamp', 'continue', { step: 'place' });
              setGuidedStep('details');
            },
            isApplyDisabled,
          )
        : applyButton}
    </div>
  );

  const uploadDropzone = awaitingUpload
    ? ctx.slots?.uploadSlot?.({
        variant: 'dropzone',
        title: t(`${T_PREFIX}.uploadTitle`),
        onUploaded: (result) => {
          const doc = buildMinimalDoc(result.id, result.filename);
          setUploadedDoc(doc);
          setUploadedFile(result.file);
          onUploaded?.(doc);
        },
        onCleared: () => {
          setUploadedDoc(null);
          setUploadedFile(null);
        },
        onUploadedMany: onDocumentsAdded ? handleUploadedMany : undefined,
      })
    : null;

  const addMoreSlot =
    guided && onDocumentsAdded && !awaitingUpload
      ? ctx.slots?.uploadSlot?.({
          variant: 'add-more',
          onUploaded: (result) => handleUploadedMany([result]),
          onCleared: () => {},
          onUploadedMany: handleUploadedMany,
        })
      : null;

  const isLoadingState = isPdfLoading || !hasPdfData;

  const handlePlaceSignature = () => {
    const scrollTop = scrollContainerRef.current?.scrollTop ?? 0;
    addSignPosition(currentPage, SPECIMEN_SIZE.width, SPECIMEN_SIZE.height, scrollTop);
  };

  // The guided sidebar stays up while a newly selected file loads, so the
  // document list doesn't blink out on every switch.
  const sidebarColumn: ReactNode =
    awaitingUpload || (isLoadingState && !guided) ? null : (
      <FormProvider {...methods}>
        <EStampSidebar
          getScrollTop={() => scrollContainerRef.current?.scrollTop ?? 0}
          disablePlacement={isLoadingState}
          guidedStep={guidedStep}
          moveAfterSuccess={params.moveAfterSuccess}
          documents={
            documents
              ? documents.map((doc) => ({
                  ...doc,
                  incomplete:
                    guided &&
                    doc.id !== activeDocId &&
                    !hasPlacements(JSON.stringify([effectiveContext.document_type, doc.id])),
                }))
              : activeDoc
                ? [{ id: activeDoc.id, name: activeDoc.file_name ?? activeDoc.name }]
                : []
          }
          activeDocumentId={activeDocId}
          onSelectDocument={isDocumentLocked ? undefined : onSelectDocument}
          onRemoveDocument={
            isDocumentLocked || !onRemoveDocument
              ? undefined
              : (id) => {
                  analytics?.funnelAction?.('estamp', 'remove_document');
                  onRemoveDocument(id);
                }
          }
          signChosen={signChosen}
          addMoreSlot={addMoreSlot}
          revealDetails={revealDetails}
          saveStep={hasSaveStep ? { value: saveTarget, onChange: setSaveTarget } : undefined}
          layout={layout}
          onCloseModule={onCloseModule}
          signStep={
            guided
              ? {
                  gate: signGate.gate,
                  creditCount: signGate.creditCount,
                  payAsYouGo: signGate.payAsYouGo,
                  onPlace: handlePlaceSignature,
                  placementLocked: isSigningLocked,
                }
              : undefined
          }
        />
      </FormProvider>
    );

  // On the e-Sign step the stamps are settled and only signatures move.
  const isSignStep = guided && guidedStep === 'sign';
  const pagePositions = positions.filter((p) => p.page === currentPage);
  const pageSignPositions = isSignStep ? signPositions.filter((p) => p.page === currentPage) : [];
  const bounds = pdfDimensions
    ? { width: pdfDimensions.displayWidth, height: pdfDimensions.displayHeight }
    : null;
  const overlay: ReactNode = bounds ? (
    <>
      {pagePositions.map((pos) => (
        <StampPlacement
          key={pos.id}
          position={pos}
          bounds={bounds}
          onPositionChange={updatePosition}
          onDelete={removePosition}
          readOnly={isSignStep || isStampDone || guidedStep === 'details'}
        />
      ))}
      {pageSignPositions.map((pos) => (
        <SignatureBox
          key={`sign-${pos.id}`}
          position={pos}
          specimen={signGate.specimen}
          bounds={bounds}
          onPositionChange={isSigningLocked ? () => {} : updateSignPosition}
          onDelete={isSigningLocked ? () => {} : removeSignPosition}
        />
      ))}
    </>
  ) : null;

  return {
    step: guidedStep,
    sidebarColumn,
    footer,
    handleClose,
    awaitingUpload,
    uploadDropzone,
    guidedStep: guided ? guidedStep : null,
    /** The guided flow's steps for the stepper; without a save destination there is no save step. */
    guidedSteps: params.moveAfterSuccess
      ? ['place', 'details', 'save']
      : hasSaveStep
        ? GUIDED_STEP_ORDER
        : GUIDED_STEP_ORDER.filter((s) => s !== 'save'),
    isLoadingState,
    previewData,
    scrollContainerRef,
    currentPage,
    onPageChange: setCurrentPage,
    overlay,
    onDimensionsChange: handleDimensionsChange,
    onScaleChange: handleScaleChange,
    onPassword,
    otpDialog: guided ? otpFlow.otpDialog : null,
  };
}
