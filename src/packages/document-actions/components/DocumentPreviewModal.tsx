import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { readDocumentUrl, writeDocumentUrl } from '../lib/document-url-state';
import { GuidedSteps } from './GuidedSteps';
import processingDocumentIcon from '../assets/processing-document.svg';
import processingWarningIcon from '../assets/processing-warning.svg';
import { ModuleCard } from './preview-panel/ModuleCard';
import { useTranslation } from 'react-i18next';
import { match, P } from 'ts-pattern';
import {
  Button,
  DialogClose,
  DialogContent,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
  DropdownContent,
  DropdownItem,
  DropdownRoot,
  DropdownTrigger,
  FilePdfIcon,
  FileWordIcon,
  resolvePreviewKind,
} from '@business-control-ui/ui';
import { useDocumentActions, type LegacyDocumentLike } from '../context';
import {
  ArrowBackIcon,
  ChevronDownIcon,
  CloseIcon,
  DocumentDetailsIcon,
  DownloadIcon,
  EditDocumentIcon,
  EMeteraiFlatIcon,
  ESignatureFlatIcon,
  GenerateDocumentIcon,
  SpinnerIcon,
} from './icons';
import { PdfPreviewPane } from './PdfPreviewPane';
import { PreviewModulePanel } from './preview-panel/PreviewModulePanel';
import { useDocumentPreviewModules } from './preview-panel/use-document-preview-modules';
import { useDocumentView } from '../hooks/use-document-view';
import { useDocumentDetail } from '../hooks/use-document-detail';
import { useDownloadDocument } from '../hooks/use-download-document';
import { useLegacyPreview } from '../hooks/use-legacy-preview';
import { usePdfPassword } from '../hooks/use-pdf-password';
import { useEsignSigning } from '../hooks/use-esign-signing';
import { useEstampSigning, type EstampQueuedDocument } from '../hooks/use-estamp-signing';
import { PreviewUnavailable } from './PreviewUnavailable';
import {
  isEligibleForESign,
  isEligibleForEMeterai,
  isSignInProgress,
  isStampInProgress,
  SIGN_STATUS,
  STAMP_STATUS,
} from '../lib/sign-stamp-utils';
import type { Document, DocumentContext } from '../types/document';

interface DocumentPreviewModalProps {
  open: boolean;
  allowWordPreview?: boolean;
  onOpenChange: (open: boolean) => void;
  documentId: string;
  documentName: string;
  /** Label of the header's back link, naming where closing returns to. */
  backLabel?: string;
  variant?: 'default' | 'legacy';
  /** Read-only PDF/image preview as a dark lightbox (floating header + toolbar) instead of
   *  the full-screen white page. Word files keep the editor; action flows keep the page. */
  lightbox?: boolean;
  // Action mode support
  document?: Document | LegacyDocumentLike | null;
  context?: DocumentContext;
  action?: null | 'esign' | 'estamp';
  onActionChange?: (action: null | 'esign' | 'estamp') => void;
  /** Upload-first flow: no document yet. The sidebar shows an upload slot, then
   *  proceeds with the given action (esign/estamp) on the uploaded file. */
  uploadAction?: 'esign' | 'estamp';
  onUploadedNavigate?: () => void;
  /** Called once the upload-first flow persists the document, so the host can
   *  swap this modal into a normal preview of the uploaded document. */
  onUploaded?: (doc: Document) => void;
  /** Keep the guided "Add e-Meterai" header, sidebar and stepper after the
   *  upload-first flow has swapped in the uploaded document. */
  guidedEstamp?: boolean;
  /** Guided e-Meterai: every file queued for stamping. `document` is the active
   *  one; the host switches it via `onSelectDocument`. */
  estampDocuments?: EstampQueuedDocument[];
  onSelectDocument?: (id: string) => void;
  onRemoveDocument?: (id: string) => void;
  /** Guided e-Meterai: files dropped or added — the host appends them to the list. */
  onDocumentsAdded?: (docs: Document[]) => void;
  /** Guided e-Meterai: the active file was stamped. The host drops it and moves
   *  on to the next one; without this the modal closes as usual. */
  onDocumentStamped?: (id: string) => void;
}

/** Outlined pill used on the dark lightbox header (Figma "02 Button Outlined", inverse). */
const LIGHTBOX_PILL =
  'inline-flex min-h-9 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full border border-[#404040] px-4 py-2 text-sm font-medium leading-[18px] tracking-[0.15px] text-white shadow-[0_1px_2px_rgba(0,0,0,0.05)] transition-colors hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60 disabled:pointer-events-none disabled:opacity-50';

export function DocumentPreviewModal({
  open,
  allowWordPreview = false,
  onOpenChange,
  documentId,
  documentName,
  backLabel,
  variant = 'default',
  lightbox: lightboxProp = false,
  document,
  context,
  action: actionProp = null,
  onActionChange,
  uploadAction,
  onUploadedNavigate,
  onUploaded,
  guidedEstamp: guidedEstampProp = false,
  estampDocuments,
  onSelectDocument,
  onRemoveDocument,
  onDocumentsAdded,
  onDocumentStamped,
}: DocumentPreviewModalProps) {
  const ctx = useDocumentActions();
  const { analytics, legacyApi, slots } = ctx;
  const isLegacy = variant === 'legacy';
  const uploadMode = !isLegacy && uploadAction != null;
  const [urlState] = useState(() => {
    const state = readDocumentUrl(new URL(window.location.href));
    return state?.documentId === documentId ? state : null;
  });
  const scaleRef = useRef<number | null>(null);
  const uploadedHere = useRef(uploadMode || urlState?.uploadOrigin || false);
  const [completedDocument, setCompletedDocument] = useState<Document | null>(() =>
    urlState?.uploadOrigin && urlState.step === 'save' && !isLegacy
      ? ((document as Document | null) ?? null)
      : null,
  );
  const [wordMode, setWordMode] = useState<'preview' | 'edit'>('preview');
  const [wordCanEdit, setWordCanEdit] = useState(false);
  const [submittedAction, setSubmittedAction] = useState<{
    documentId: string;
    action: typeof actionProp;
  } | null>(null);
  if (uploadMode) uploadedHere.current = true;
  const moveAfterSuccess = !isLegacy && uploadedHere.current;
  useEffect(() => {
    if (!open) {
      uploadedHere.current = false;
      setCompletedDocument(null);
      setSubmittedAction(null);
      scaleRef.current = null;
    }
  }, [open]);
  useEffect(() => {
    setWordMode('preview');
    setWordCanEdit(false);
  }, [open, documentId]);
  const action = isLegacy ? null : uploadMode ? uploadAction : actionProp;
  const isGuidedEstamp =
    action === 'estamp' && (uploadMode || guidedEstampProp || !!urlState?.guided);
  const { t } = useTranslation();
  const trackedRef = useRef(false);
  const backdropDownRef = useRef(false);
  const closeGuardRef = useRef<(() => Promise<boolean>) | null>(null);
  const setCloseGuard = useCallback((guard: (() => Promise<boolean>) | null) => {
    closeGuardRef.current = guard;
  }, []);
  const requestClose = useCallback(async () => {
    if (!closeGuardRef.current || (await closeGuardRef.current())) onOpenChange(false);
  }, [onOpenChange]);

  const actionContext = variant === 'default' ? context : undefined;

  // Eligibility (canESign/resume detection) must reflect live sign/stamp status,
  // not the frozen snapshot the host captured on open. For unified documents we
  // re-read detail from the query cache so a completed send (BE now
  // IN_PROGRESS_SEND_DOCUMENT) disables re-signing instead of hitting BC-D-007.
  const { data: freshDocument } = useDocumentDetail(
    documentId,
    variant === 'default' && open && !!documentId,
    actionContext ?? { document_type: 'general' },
  );
  const resolvedDocument =
    variant === 'default'
      ? ((freshDocument ?? document) as Document | null)
      : (document as LegacyDocumentLike | null);
  const hasDocument = resolvedDocument != null;

  const canESign = !isLegacy && hasDocument && isEligibleForESign(resolvedDocument as Document);
  const canEMeterai =
    !isLegacy && hasDocument && isEligibleForEMeterai(resolvedDocument as Document);

  const signInProgress = !isLegacy && hasDocument && isSignInProgress(resolvedDocument as Document);
  const stampInProgress =
    !isLegacy && hasDocument && isStampInProgress(resolvedDocument as Document);
  const signingSubmitted =
    submittedAction?.documentId === documentId && submittedAction.action === 'esign';
  const signProcessing =
    signInProgress &&
    (signingSubmitted ||
      (resolvedDocument as Document).sign_status === SIGN_STATUS.IN_PROGRESS_SIGNING ||
      (resolvedDocument as Document).sign_detail?.orderType === 'SYSTEM');
  const stampingSubmitted =
    submittedAction?.documentId === documentId && submittedAction.action === 'estamp';
  const stampProcessing =
    stampInProgress ||
    (stampingSubmitted &&
      (resolvedDocument as Document | null)?.stamp_status === STAMP_STATUS.NOT_STAMPED);
  const actionProcessing =
    action === 'esign' ? signProcessing : action === 'estamp' && stampProcessing;
  const processing = !completedDocument && actionProcessing;
  const processingLabel = t(
    action === 'esign'
      ? 'documentRepository.legacy.status.signingInProgress'
      : 'documentRepository.legacy.status.stampingInProgress',
  );

  // Handle action button clicks
  const handleActionChange = useCallback(
    async (newAction: null | 'esign' | 'estamp') => {
      if (isLegacy) return;
      if (!closeGuardRef.current || (await closeGuardRef.current())) onActionChange?.(newAction);
    },
    [isLegacy, onActionChange],
  );
  const previousProcessing = useRef<{ documentId: string; action: typeof action } | null>(null);
  useEffect(() => {
    const previous = previousProcessing.current;
    previousProcessing.current = open && processing ? { documentId, action } : null;
    if (!open || processing || previous?.documentId !== documentId || previous.action !== action)
      return;
    const finished =
      action === 'esign'
        ? (resolvedDocument as Document | null)?.sign_status === SIGN_STATUS.SIGNED
        : action === 'estamp' &&
          (resolvedDocument as Document | null)?.stamp_status === STAMP_STATUS.STAMPED;
    if (finished) void handleActionChange(null);
  }, [open, processing, documentId, action, resolvedDocument, handleActionChange]);

  const closeAction = useCallback(() => {
    if (uploadMode) onOpenChange(false);
    else handleActionChange(null);
  }, [uploadMode, onOpenChange, handleActionChange]);

  // ONE password capture shared by the read-only view and both action flows, so
  // the underlying react-pdf Document (owned by the single PdfPreviewPane below)
  // only ever prompts once per document, regardless of which mode is active.
  const sharedPassword = usePdfPassword(() => onOpenChange(false));

  // Both hooks are called unconditionally (Rules of Hooks) but their internal
  // queries/mutations stay dormant until `open: action === 'x'` flips true, so
  // there's no extra network/API activity while the other mode (or read-only) is showing.
  const onSigningOpenChange = useCallback(
    (nextOpen: boolean) => {
      if (!nextOpen) closeAction();
    },
    [closeAction],
  );

  const finishUploadFlow = () => {
    setCompletedDocument(null);
    if (actionProcessing) return;
    if (action === 'estamp' && onDocumentStamped && completedDocument) {
      onDocumentStamped(completedDocument.id);
    } else {
      onUploadedNavigate?.();
      onOpenChange(false);
    }
  };
  const completeAction = (signedDocument?: Document) => {
    const completed = signedDocument ?? resolvedDocument;
    setSubmittedAction({ documentId: completed?.id?.toString() ?? documentId, action });
    if (moveAfterSuccess && completed) {
      setCompletedDocument(completed as Document);
    } else if ((action === 'esign' && signInProgress) || action === 'estamp') {
      return;
    } else {
      onOpenChange(false);
    }
  };

  const shared = {
    externalPassword: sharedPassword,
    modalOpen: open,
    onSuccess: completeAction,
    moveAfterSuccess,
    // Sidebars render as cards in the module panel; their × closes the action.
    layout: 'cards',
    onCloseModule: closeAction,
  } as const;
  const buildSigningInput = (thisAction: 'esign' | 'estamp') =>
    match({ uploadMode, variant })
      .with({ uploadMode: true }, () => ({
        source: 'upload' as const,
        onUploadedNavigate: moveAfterSuccess ? undefined : onUploadedNavigate,
        onUploaded: (doc: Document) => {
          uploadedHere.current = true;
          onUploaded?.(doc);
        },
        open: action === thisAction && !processing,
        actionActive: action === thisAction,
        onOpenChange: onSigningOpenChange,
        ...shared,
      }))
      .with({ variant: 'legacy' }, () => ({
        source: 'legacy' as const,
        document: resolvedDocument as LegacyDocumentLike | null,
        open: action === thisAction && !processing,
        actionActive: action === thisAction,
        onOpenChange: onSigningOpenChange,
        ...shared,
      }))
      .with({ variant: P._ }, () => ({
        source: 'document' as const,
        document: resolvedDocument as Document | null,
        context: actionContext ?? { document_type: 'general' },
        open: action === thisAction && !processing,
        actionActive: action === thisAction,
        onOpenChange: onSigningOpenChange,
        ...shared,
      }))
      .exhaustive();

  const esign = useEsignSigning(buildSigningInput('esign'));
  const estamp = useEstampSigning({
    ...buildSigningInput('estamp'),
    guided: isGuidedEstamp,
    documents: estampDocuments,
    onSelectDocument,
    onRemoveDocument,
    onDocumentsAdded,
    onSuccess:
      !moveAfterSuccess && isGuidedEstamp && onDocumentStamped && resolvedDocument
        ? () => onDocumentStamped((resolvedDocument as Document).id)
        : shared.onSuccess,
  });

  const activeSigning = match(processing ? null : action)
    .with('esign', () => esign)
    .with('estamp', () => estamp)
    .otherwise(() => null);

  // Read-only blob — only one of these two actually fetches, gated by variant.
  const {
    objectUrl: defaultObjectUrl,
    blob: defaultBlob,
    isLoading: isDefaultLoading,
    error: defaultError,
  } = useDocumentView(
    documentId,
    variant === 'default' && open && !!documentId,
    actionContext ?? { document_type: 'general' },
  );
  const {
    objectUrl: legacyObjectUrl,
    data: legacyData,
    isLoading: isLegacyLoading,
    error: legacyError,
  } = useLegacyPreview(Number(documentId), documentName, variant === 'legacy' && open);

  const readOnlyBlob = variant === 'legacy' ? legacyData : defaultBlob;
  const readOnlyObjectUrl = variant === 'legacy' ? legacyObjectUrl : defaultObjectUrl;
  const readOnlyLoading = variant === 'legacy' ? isLegacyLoading : isDefaultLoading;
  const readOnlyError = (variant === 'legacy' ? legacyError : defaultError)?.message ?? null;
  const readOnlyKind = resolvePreviewKind(readOnlyBlob?.type, documentName);

  const showWordPane =
    allowWordPreview &&
    readOnlyKind === 'word' &&
    variant === 'default' &&
    !uploadMode &&
    !!slots?.wordPreview &&
    !!resolvedDocument;

  const isLightbox =
    lightboxProp &&
    !isLegacy &&
    !uploadMode &&
    action === null &&
    (readOnlyKind !== 'word' || (showWordPane && wordMode === 'preview'));

  const downloadUnifiedMutation = useDownloadDocument();

  const handleDownload = useCallback(async () => {
    if (!resolvedDocument) return;
    if (closeGuardRef.current && !(await closeGuardRef.current())) return;
    if (variant === 'legacy') {
      legacyApi!.download((resolvedDocument as LegacyDocumentLike).id, documentName);
    } else {
      downloadUnifiedMutation.mutate({
        documentId: (resolvedDocument as Document).id,
        context: actionContext ?? { document_type: 'general' },
        documentName,
      });
    }
  }, [resolvedDocument, documentName, variant, actionContext, legacyApi, downloadUnifiedMutation]);

  const handleReadOnlyDownload = useCallback(() => {
    if (variant === 'legacy') {
      legacyApi!.download(Number(documentId), documentName);
    } else {
      downloadUnifiedMutation.mutate(
        { documentId, context: actionContext ?? { document_type: 'general' }, documentName },
        {
          onSuccess: () => analytics?.downloadDocument('SUCCESS'),
          onError: (err) => analytics?.downloadDocument('FAIL', err),
        },
      );
    }
  }, [
    variant,
    documentId,
    documentName,
    actionContext,
    legacyApi,
    downloadUnifiedMutation,
    analytics,
  ]);

  const handlePrint = useCallback(() => {
    if (!readOnlyObjectUrl) return;
    const frame = window.document.createElement('iframe');
    frame.style.cssText = 'position:fixed;width:0;height:0;border:0;visibility:hidden';
    frame.src = readOnlyObjectUrl;
    frame.onload = () => {
      frame.contentWindow?.focus();
      frame.contentWindow?.print();
      window.setTimeout(() => frame.remove(), 60_000);
    };
    window.document.body.appendChild(frame);
  }, [readOnlyObjectUrl]);

  useEffect(() => {
    if (open && !trackedRef.current) {
      trackedRef.current = true;
      analytics?.openDocument('SUCCESS');
    }
    if (!open) trackedRef.current = false;
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  // The single shared PdfPreviewPane — rendered at one fixed position regardless
  // of `action`, so the underlying react-pdf Document is never remounted when
  // switching between read-only preview and e-sign/e-materai placement mode.
  const showPdfPane = activeSigning
    ? !activeSigning.awaitingUpload && !activeSigning.isLoadingState
    : readOnlyKind === 'pdf' && !readOnlyLoading && !readOnlyError;

  const urlStep = completedDocument ? 'save' : processing ? 'processing' : activeSigning?.step;
  useLayoutEffect(() => {
    if (!open || !documentId) return;
    const url = writeDocumentUrl(new URL(window.location.href), {
      documentId,
      action,
      step: urlStep,
      context: context ?? { document_type: 'general' },
      guided: !!isGuidedEstamp,
      uploadOrigin: uploadedHere.current,
      legacy: isLegacy,
    });
    window.history.replaceState(window.history.state, '', url.href);
  }, [open, documentId, action, urlStep, context, isGuidedEstamp, isLegacy]);

  useLayoutEffect(() => {
    if (!open || !documentId) return;
    return () => {
      const url = new URL(window.location.href);
      if (url.searchParams.get('document_id') !== documentId) return;
      window.history.replaceState(window.history.state, '', writeDocumentUrl(url, null).href);
    };
  }, [open, documentId]);

  const showUploadDropzone =
    uploadMode && activeSigning?.awaitingUpload && activeSigning.uploadDropzone != null;

  const pagingProps = activeSigning
    ? { currentPage: activeSigning.currentPage, onPageChange: activeSigning.onPageChange }
    : {};

  const leadSteps =
    action === 'esign'
      ? [
          t('documentRepository.legacy.esign.steps.addSign'),
          t('documentRepository.legacy.esign.steps.fillLocation'),
        ]
      : [
          t('documentRepository.legacy.estamp.steps.addStamp'),
          t('documentRepository.legacy.estamp.steps.fillDetails'),
        ];

  const modules = useDocumentPreviewModules({
    hasDocument,
    action,
    isGuidedEstamp,
    canESign: canESign || signInProgress,
    canEMeterai: canEMeterai || stampInProgress,
    allowEMeterai: true,
    onActionChange: (next) => {
      if (next && next !== action) analytics?.flowEntry?.(next, 'doc_preview_panel');
      void handleActionChange(next);
    },
    signingContent: processing ? (
      <>
        <GuidedSteps
          compact
          current={moveAfterSuccess ? 3 : 2}
          steps={[
            ...leadSteps,
            ...(moveAfterSuccess ? [t('documentRepository.preview.moveDocument.title')] : []),
            processingLabel,
          ]}
          className="rounded-lg bg-white px-4 py-3"
        />
        <ModuleCard
          open
          onOpenChange={() => {}}
          collapsible={false}
          title={processingLabel}
          icon={<img src={processingDocumentIcon} alt="" />}
          contentClassName="pt-4"
        >
          <div
            role="status"
            className="text-warning-700 flex items-center gap-3 rounded-lg border border-amber-300 bg-amber-100 py-3 pl-4 pr-3 text-xs leading-4"
          >
            <img src={processingWarningIcon} alt="" className="shrink-0" />
            {t(
              action === 'esign'
                ? 'documentRepository.legacy.status.signingStillInProgress'
                : 'documentRepository.legacy.status.stampingStillInProgress',
            )}
          </div>
        </ModuleCard>
      </>
    ) : completedDocument ? (
      <>
        <GuidedSteps
          compact
          current={2}
          steps={[
            ...leadSteps,
            t('documentRepository.preview.moveDocument.title'),
            ...(actionProcessing ? [processingLabel] : []),
          ]}
          className="rounded-lg bg-white px-4 py-3"
        />
        <ModuleCard
          open
          onOpenChange={() => {}}
          collapsible={false}
          title={t('documentRepository.preview.moveDocument.title')}
          icon={<DocumentDetailsIcon />}
          contentClassName="gap-6 pt-4"
        >
          <p className="text-sm leading-5 text-neutral-600">
            {t('documentRepository.preview.moveDocument.description')}
          </p>
          {slots?.moveAction?.({
            documentId: completedDocument.id,
            documentName: completedDocument.file_name ?? completedDocument.name,
            context: actionContext ?? { document_type: 'general' },
          })}
        </ModuleCard>
      </>
    ) : action === 'esign' ? (
      esign.sidebarColumn
    ) : (
      estamp.sidebarColumn
    ),
  });

  const showPanel = !isLegacy && action !== null && !showUploadDropzone;

  return (
    <DialogRoot
      open={open}
      onOpenChange={(nextOpen) => {
        if (nextOpen) onOpenChange(true);
        else void requestClose();
      }}
    >
      <DialogPortal>
        <DialogOverlay
          className={`data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 fixed inset-0 z-[9998] ${isLightbox ? 'bg-black/90' : 'bg-black/70'}`}
          aria-hidden
        />
        <DialogContent
          className={`${isLightbox ? 'bg-transparent' : 'bg-neutral-0'} fixed inset-0 z-[9998] flex flex-col overflow-hidden [--radius-infinite:9999px] [--radius-lg:16px] [--radius-md:12px] [--radius-sm:8px] [--radius-xl:24px] [--radius-xs:4px] [--text-2xl--line-height:32px] [--text-2xl:22px] [--text-2xs--line-height:16px] [--text-2xs:10px] [--text-3xl--line-height:40px] [--text-3xl:28px] [--text-md--line-height:22px] [--text-md:16px] focus:outline-none`}
          aria-describedby={undefined}
          onEscapeKeyDown={(event) => {
            event.preventDefault();
            void requestClose();
          }}
        >
          {isLightbox ? (
            <div className="flex h-[60px] shrink-0 items-center gap-4 px-6">
              <DialogClose asChild>
                <button
                  type="button"
                  className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded text-[#e8ebed] transition-colors hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                  aria-label={t('documentRepository.preview.close')}
                >
                  <CloseIcon className="size-6" />
                </button>
              </DialogClose>
              {readOnlyKind === 'word' ? (
                <FileWordIcon className="size-6 shrink-0" aria-hidden />
              ) : (
                <FilePdfIcon className="size-6 shrink-0" aria-hidden />
              )}
              <DialogTitle className="min-w-0 flex-1 truncate text-lg font-medium leading-8 text-[#e8ebed]">
                {documentName}
              </DialogTitle>
              {hasDocument && (
                <div className="flex shrink-0 items-center">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      className={LIGHTBOX_PILL}
                      onClick={() => {
                        analytics?.flowEntry?.('esign', 'doc_preview_panel');
                        void handleActionChange('esign');
                      }}
                      disabled={!canESign && !signInProgress}
                    >
                      <ESignatureFlatIcon className="size-4" />
                      {signInProgress
                        ? t('documentRepository.legacy.status.signingInProgress')
                        : t('documentRepository.legacy.esign.title')}
                    </button>
                    <button
                      type="button"
                      className={LIGHTBOX_PILL}
                      onClick={() => {
                        analytics?.flowEntry?.('estamp', 'doc_preview_panel');
                        void handleActionChange('estamp');
                      }}
                      disabled={!canEMeterai && !stampInProgress}
                    >
                      <EMeteraiFlatIcon className="size-4" />
                      {stampInProgress
                        ? t('documentRepository.legacy.status.stampingInProgress')
                        : t('documentRepository.legacy.estamp.title')}
                    </button>
                  </div>
                  {showWordPane && wordCanEdit && (
                    <>
                      <div
                        className="mx-4 h-6 w-0.5 shrink-0 rounded-full bg-[#4d4d4d]"
                        aria-hidden
                      />
                      <DropdownRoot>
                        <DropdownTrigger asChild>
                          <button type="button" className={`${LIGHTBOX_PILL} !pr-3`}>
                            <EditDocumentIcon className="size-4" />
                            {t('documentRepository.preview.edit')}
                            <ChevronDownIcon className="size-4" aria-hidden />
                          </button>
                        </DropdownTrigger>
                        <DropdownContent className="z-[9999] min-w-[200px]">
                          <DropdownItem
                            onSelect={() => {
                              void (async () => {
                                if (closeGuardRef.current && !(await closeGuardRef.current()))
                                  return;
                                setWordMode('edit');
                              })();
                            }}
                          >
                            <EditDocumentIcon className="size-4" />
                            {t('documentRepository.preview.editDocument')}
                          </DropdownItem>
                          <DropdownItem
                            disabled={!ctx.onGenerateNewDocument}
                            onSelect={() =>
                              ctx.onGenerateNewDocument?.({
                                documentId,
                                documentName,
                                context: actionContext ?? { document_type: 'general' },
                              })
                            }
                          >
                            <GenerateDocumentIcon className="size-4" />
                            {t('documentRepository.preview.generateNewDocument')}
                          </DropdownItem>
                        </DropdownContent>
                      </DropdownRoot>
                    </>
                  )}
                  {variant === 'default' &&
                    context?.document_type !== 'workspace' &&
                    slots?.shareAction && (
                      <>
                        <div
                          className="mx-4 h-6 w-0.5 shrink-0 rounded-full bg-[#4d4d4d]"
                          aria-hidden
                        />
                        {slots.shareAction({
                          documentId: (resolvedDocument as Document).id,
                          documentName,
                          context: actionContext ?? { document_type: 'general' },
                          lightbox: true,
                        })}
                      </>
                    )}
                </div>
              )}
            </div>
          ) : (
            <div className="flex min-h-16 shrink-0 flex-wrap items-center gap-x-4 gap-y-2 bg-white px-6 py-2 shadow-[0_1px_2px_rgba(0,0,0,0.1)] lg:flex-nowrap">
              <DialogClose asChild>
                <button
                  type="button"
                  className="flex min-h-10 shrink-0 cursor-pointer items-center gap-2 rounded px-1 text-sm font-medium leading-5 text-[#003eb8] transition-colors hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-300"
                >
                  <ArrowBackIcon className="size-4" />
                  {backLabel ?? t('documentRepository.preview.panel.back')}
                </button>
              </DialogClose>
              {showUploadDropzone || !documentName ? (
                <DialogTitle className="sr-only">
                  {t(
                    action === 'esign'
                      ? 'documentRepository.legacy.esign.title'
                      : 'documentRepository.legacy.estamp.title',
                  )}
                </DialogTitle>
              ) : (
                <>
                  <div className="h-8 w-px shrink-0 bg-[#eee]" aria-hidden />
                  <DialogTitle className="min-w-0 truncate text-lg font-medium leading-7 text-neutral-900">
                    {documentName}
                  </DialogTitle>
                </>
              )}
              <div className="flex-1" />
              {hasDocument && !showUploadDropzone && (!isGuidedEstamp || processing) && (
                <div className="flex w-full flex-wrap items-center justify-end gap-2 lg:w-auto lg:shrink-0 lg:gap-4">
                  {!isLegacy && (
                    <>
                      <Button
                        type="button"
                        variant={action === 'esign' ? 'primary' : 'outline-dark'}
                        size="sm"
                        onClick={() => {
                          if (action !== 'esign')
                            analytics?.flowEntry?.('esign', 'doc_preview_panel');
                          void handleActionChange(action === 'esign' ? null : 'esign');
                        }}
                        disabled={!canESign && !signInProgress}
                      >
                        <ESignatureFlatIcon className="size-4" />
                        {signInProgress
                          ? t('documentRepository.legacy.status.signingInProgress')
                          : t('documentRepository.legacy.esign.title')}
                      </Button>
                      <Button
                        type="button"
                        variant={action === 'estamp' ? 'primary' : 'outline-dark'}
                        size="sm"
                        onClick={() => {
                          if (action !== 'estamp')
                            analytics?.flowEntry?.('estamp', 'doc_preview_panel');
                          void handleActionChange(action === 'estamp' ? null : 'estamp');
                        }}
                        disabled={!canEMeterai && !stampInProgress}
                      >
                        <EMeteraiFlatIcon className="size-4" />
                        {stampInProgress
                          ? t('documentRepository.legacy.status.stampingInProgress')
                          : t('documentRepository.legacy.estamp.title')}
                      </Button>
                    </>
                  )}
                  <div className="h-6 w-px shrink-0 bg-neutral-200" />
                  <Button type="button" variant="outline-dark" size="sm" onClick={handleDownload}>
                    <DownloadIcon className="size-4" />
                    {t('documentRepository.table.actions.download')}
                  </Button>
                  {variant === 'default' &&
                    context?.document_type !== 'workspace' &&
                    slots?.shareAction &&
                    slots.shareAction({
                      documentId: (resolvedDocument as Document).id,
                      documentName,
                      context: actionContext ?? { document_type: 'general' },
                    })}
                </div>
              )}
              <DialogClose asChild>
                <button
                  type="button"
                  className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-neutral-900 transition-colors hover:bg-neutral-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-300"
                  aria-label={t('documentRepository.preview.close')}
                >
                  <CloseIcon className="size-5" />
                </button>
              </DialogClose>
            </div>
          )}

          {/* Content */}
          <div className="relative flex min-h-0 flex-1 overflow-hidden">
            {showUploadDropzone && (
              <div className="flex min-h-0 flex-1 bg-white p-4">
                {activeSigning?.uploadDropzone}
              </div>
            )}

            {showPanel && <PreviewModulePanel modules={modules} mobileOpen />}

            {/* The shared react-pdf <Page> only fires onLoadSuccess when it
             * (re)mounts — it does NOT refire on an esign↔estamp action switch
             * (same file/page, instance stable). So whichever store wasn't active
             * at load time would keep pdfDimensions=null and render no overlay.
             * Route dims + scale to BOTH stores on every event so the inactive one
             * is seeded and stays in sync on zoom; the overlay (guarded on
             * pdfDimensions) then renders as soon as its action activates. */}
            {showUploadDropzone ? null : showPdfPane ? (
              <PdfPreviewPane
                file={
                  completedDocument
                    ? (readOnlyBlob ?? activeSigning?.previewData ?? null)
                    : activeSigning
                      ? activeSigning.previewData
                      : readOnlyBlob
                }
                mode={action === null ? 'stacked' : 'paged'}
                initialScale={action === 'estamp' ? 1.6 : undefined}
                className={isLightbox ? 'bg-transparent' : undefined}
                toolbarPlacement={isLightbox ? 'top' : undefined}
                pageWidth={isLightbox ? 766 : undefined}
                onDownload={isLightbox ? handleReadOnlyDownload : undefined}
                onPrint={isLightbox && readOnlyObjectUrl ? handlePrint : undefined}
                {...pagingProps}
                onDimensionsChange={(dims) => {
                  if (scaleRef.current === null) scaleRef.current = action === 'estamp' ? 1.6 : 1;
                  esign.onDimensionsChange(dims);
                  estamp.onDimensionsChange(dims);
                }}
                onScaleChange={(next, prev) => {
                  scaleRef.current = next;
                  esign.onScaleChange(next, prev);
                  estamp.onScaleChange(next, prev);
                }}
                onPassword={sharedPassword.onPassword}
                scrollContainerRef={activeSigning?.scrollContainerRef}
                overlay={completedDocument ? undefined : activeSigning?.overlay}
                onBackdropClick={action === null ? () => void requestClose() : undefined}
              />
            ) : (
              <div
                className={
                  showWordPane
                    ? 'flex min-h-0 min-w-0 flex-1 overflow-hidden'
                    : `flex min-h-0 flex-1 items-center justify-center overflow-auto p-8 ${isLightbox ? '' : 'bg-[rgba(98,116,142,0.1)]'}`
                }
                onPointerDown={(e) => {
                  backdropDownRef.current = e.target === e.currentTarget;
                }}
                onClick={(e) => {
                  if (action === null && backdropDownRef.current && e.target === e.currentTarget) {
                    void requestClose();
                  }
                }}
              >
                {action === null && readOnlyLoading && (
                  <div className="flex flex-col items-center gap-3">
                    <SpinnerIcon className="size-8 animate-spin text-neutral-500" />
                    <p className="text-sm text-neutral-500">
                      {t('documentRepository.preview.loading')}
                    </p>
                  </div>
                )}
                {action === null && !readOnlyLoading && readOnlyError && (
                  <p className="text-error-500 text-sm">{readOnlyError}</p>
                )}
                {action === null &&
                  !readOnlyLoading &&
                  !readOnlyError &&
                  readOnlyKind === 'image' && (
                    <img
                      src={readOnlyObjectUrl ?? undefined}
                      alt={documentName}
                      className="shadow-elevation-1 max-h-[80vh] max-w-full rounded object-contain"
                    />
                  )}
                {action === null &&
                  !readOnlyLoading &&
                  !readOnlyError &&
                  showWordPane &&
                  !!readOnlyBlob &&
                  slots!.wordPreview!({
                    documentId,
                    documentName,
                    document: resolvedDocument as Document,
                    context: actionContext ?? { document_type: 'general' },
                    file: readOnlyBlob,
                    setCloseGuard,
                    mode: wordMode,
                    onCapabilities: ({ canEdit }) => setWordCanEdit(canEdit),
                  })}
                {action === null &&
                  !readOnlyLoading &&
                  !readOnlyError &&
                  readOnlyKind !== 'image' &&
                  readOnlyKind !== 'pdf' &&
                  !showWordPane && (
                    <PreviewUnavailable
                      tone="light"
                      downloadUrl={readOnlyObjectUrl}
                      fileName={documentName}
                      onDownload={handleReadOnlyDownload}
                    />
                  )}

                {activeSigning?.awaitingUpload && (
                  <p className="text-sm text-neutral-500">
                    {t('documentRepository.legacy.uploadSlot.previewPlaceholder')}
                  </p>
                )}
                {activeSigning?.isLoadingState &&
                  !activeSigning.awaitingUpload &&
                  (readOnlyError ? (
                    <p role="alert" className="text-error-500 text-sm">
                      {t('documentRepository.preview.documentUnavailable')}
                    </p>
                  ) : (
                    <p className="text-sm text-neutral-500">{t('documentRepository.loading')}</p>
                  ))}
              </div>
            )}
          </div>

          {/* Footer bar — only when an action is active */}
          {action !== null && activeSigning && !showUploadDropzone && (
            <div className="flex h-20 shrink-0 items-center justify-between border-t border-neutral-200 bg-white px-6">
              {completedDocument ? (
                <Button
                  type="button"
                  variant="primary"
                  size="md"
                  className="ml-auto"
                  onClick={finishUploadFlow}
                >
                  {t(
                    actionProcessing
                      ? 'documentRepository.preview.moveDocument.continue'
                      : 'documentRepository.uploadDialog.done',
                  )}
                </Button>
              ) : (
                activeSigning.footer
              )}
            </div>
          )}
        </DialogContent>
      </DialogPortal>

      {esign.otpDialog}
      {estamp.otpDialog}
    </DialogRoot>
  );
}
