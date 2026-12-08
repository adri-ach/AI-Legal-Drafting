import { useEffect, useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { CheckCircle2, FileText, Loader2, Plus, Stamp, TriangleAlert } from 'lucide-react';
import {
  BillingMockSwitcher,
  BillingSetupDialog,
  BuyEMeteraiDialog,
  ESignOtpDialog,
  StampPlacement,
  type BillingSetupRequirement,
} from '@business-control-ui/document-actions';
import { Button, DialogShell, cn } from '@business-control-ui/ui';
import { PagedDocument } from '../components/document/PagedDocument';
import { PAGE_SIZE, paginate } from '../components/document/paper';
import { WorkspaceNav } from '../components/workspace/WorkspaceHeader';
import {
  billingSavedSince,
  useCrossTabBilling,
  useEmeteraiStatus,
  useQuotaStore,
} from '../billing';
import { documentLines } from '../export';
import { findFolder } from '../fixtures/folders';
import { draftTemplate } from '../template-definition';
import { useDraftingLanguage } from '../i18n';
import { waitForAi } from '../mock-ai';
import { pdfFileName } from '../repository';
import { useStampCopy } from '../stamp-i18n';
import { useDraftingStore } from '../store';
import type { StampBox } from '../types';

const STAMP_SIZE = 90;

type Phase = 'checking' | 'ready' | 'done';

/**
 * Node B — stamp the published PDF with e-Meterai. Billing info and quota are checked first
 * (missing billing → Global Settings in a new tab → top-up); then stamps are placed on the
 * pages, confirmed, and verified with an OTP. Each stamp uses one e-Meterai.
 */
export function StampPage({ draftId }: { draftId: string }) {
  const { copy: base } = useDraftingLanguage();
  const { copy } = useStampCopy();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const draft = useDraftingStore((s) => s.drafts[draftId]);
  const template = draftTemplate(draft, useDraftingStore.getState().templateDefinitions);
  const status = useEmeteraiStatus();
  useCrossTabBilling();

  const [phase, setPhase] = useState<Phase>('checking');
  const [boxes, setBoxes] = useState<StampBox[]>([]);
  const [page, setPage] = useState(0);
  const [setupDismissed, setSetupDismissed] = useState(false);
  /** When the Global Settings tab was opened; billing saved after this counts. */
  const [waitingSince, setWaitingSince] = useState<string | null>(null);
  const waitingBilling = waitingSince !== null;
  const [buyOpen, setBuyOpen] = useState(false);
  const [paying, setPaying] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [otpOpen, setOtpOpen] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // "Check billing info and stamp quota".
  useEffect(() => {
    let cancelled = false;
    void waitForAi().then(() => !cancelled && setPhase('ready'));
    return () => {
      cancelled = true;
    };
  }, []);

  // Billing done (in the other tab) but no credits: "Show the top-up pop-up".
  const needsTopUp = phase === 'ready' && !status.requirement && status.credits === 0;
  useEffect(() => {
    if (needsTopUp) setBuyOpen(true);
  }, [needsTopUp]);
  useEffect(() => {
    if (!status.requirement) setWaitingSince(null);
  }, [status.requirement]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  if (!draft || !template) {
    return (
      <div className="flex h-screen items-center justify-center text-sm text-neutral-600">
        {base.draftNotFound}
      </div>
    );
  }

  const pdfName = pdfFileName(draft.published ?? draft);
  const pageCount = paginate(documentLines(template, draft)).length;
  const folder = findFolder(draft.folderId);
  const missing = Math.max(0, boxes.length - status.credits);
  const setupRequirement: BillingSetupRequirement | null =
    phase === 'ready' && !setupDismissed && !waitingBilling ? status.requirement : null;

  const addStamp = () =>
    setBoxes((current) => [
      ...current,
      {
        id: Math.max(0, ...current.map((box) => box.id)) + 1,
        page,
        // Bottom-right, where the signature block usually ends; nudged so stamps don't stack.
        x: PAGE_SIZE.width - STAMP_SIZE - 64 - (current.length % 3) * 24,
        y: PAGE_SIZE.height - STAMP_SIZE - 96 - (current.length % 3) * 24,
        width: STAMP_SIZE,
        height: STAMP_SIZE,
      },
    ]);

  const pay = (quantity: number) => {
    setBuyOpen(false);
    setPaying(true);
    void waitForAi().then(() => {
      useQuotaStore.getState().topUp(quantity);
      setPaying(false);
      setToast(copy.topUpDone(quantity));
    });
  };

  const verifyOtp = () => {
    setVerifying(true);
    void waitForAi().then(() => {
      useQuotaStore.getState().consume(boxes.length);
      const store = useDraftingStore.getState();
      store.applyStamp(draftId, boxes);
      store.chooseSignAction(draftId, 'emeterai');
      setVerifying(false);
      setOtpOpen(false);
      setPhase('done');
    });
  };

  const toDocuments = () =>
    void navigate(
      folder ? { to: '/folders/$folderId', params: { folderId: folder.id } } : { to: '/' },
    );

  if (phase === 'done') {
    return (
      <div className="bg-neutral-75 flex h-screen flex-col text-neutral-800">
        <WorkspaceNav onBack={toDocuments} />
        <div
          role="status"
          className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center"
        >
          <CheckCircle2 aria-hidden="true" className="text-success-600 size-12" />
          <p className="text-lg font-medium">{copy.stampedTitle(boxes.length)}</p>
          <p className="max-w-[420px] text-sm leading-5 text-neutral-600">
            {copy.stampedBody(pdfName, status.credits)}
          </p>
          <Button variant="primary" onClick={toDocuments}>
            {copy.backToDocuments}
          </Button>
        </div>
      </div>
    );
  }

  const step = phase === 'checking' || status.requirement || status.credits === 0 ? 0 : 1;

  return (
    <div className="bg-neutral-75 flex h-screen flex-col text-neutral-800">
      <WorkspaceNav
        onBack={() => void navigate({ to: '/drafts/$draftId/sign', params: { draftId } })}
      />
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <main className="flex min-h-0 min-w-0 flex-1 flex-col">
          <p className="border-border-default flex items-center gap-2 border-b bg-white px-6 py-3 text-sm font-medium">
            <FileText aria-hidden="true" className="text-error-600 size-5" />
            {pdfName}
          </p>
          <div className="min-h-0 flex-1 overflow-auto p-6">
            <PagedDocument
              template={template}
              draft={draft}
              label={pdfName}
              overlay={(pageIndex) =>
                boxes
                  .filter((box) => box.page === pageIndex)
                  .map((box) => (
                    <StampPlacement
                      key={box.id}
                      position={box}
                      bounds={PAGE_SIZE}
                      onPositionChange={(next) =>
                        setBoxes((current) =>
                          current.map((item) =>
                            item.id === next.id ? { ...item, ...next } : item,
                          ),
                        )
                      }
                      onDelete={(id) =>
                        setBoxes((current) => current.filter((item) => item.id !== id))
                      }
                    />
                  ))
              }
            />
          </div>
        </main>

        <aside
          aria-label={copy.pageTitle}
          className="border-border-default flex shrink-0 flex-col gap-5 overflow-y-auto border-t bg-white p-5 lg:w-[360px] lg:border-l lg:border-t-0"
        >
          <h1 className="text-lg font-medium">{copy.pageTitle}</h1>
          <ol className="flex flex-col gap-2 text-sm">
            {[copy.stepCheck, copy.stepPlace, copy.stepConfirm].map((label, index) => (
              <li
                key={label}
                aria-current={index === step ? 'step' : undefined}
                className={cn(
                  'flex items-center gap-2',
                  index === step ? 'font-medium text-neutral-800' : 'text-neutral-500',
                )}
              >
                <span
                  className={cn(
                    'grid size-5 place-items-center rounded-full text-[10px] font-bold',
                    index < step
                      ? 'bg-success-600 text-white'
                      : index === step
                        ? 'border-brand-accent text-brand-accent border-2'
                        : 'border-2 border-neutral-200',
                  )}
                >
                  {index + 1}
                </span>
                {label}
              </li>
            ))}
          </ol>

          {/* "Show latest status and remaining quota" */}
          <section className="border-border-default flex flex-col gap-3 rounded-xl border p-4 text-sm">
            {phase === 'checking' ? (
              <p role="status" className="flex items-center gap-2 text-neutral-600">
                <Loader2 aria-hidden="true" className="text-progress-600 size-4 animate-spin" />
                {copy.checking}
              </p>
            ) : (
              <>
                <p
                  className={cn(
                    'flex items-center gap-2',
                    status.requirement ? 'text-warning-700' : 'text-success-700',
                  )}
                >
                  {status.requirement ? (
                    <TriangleAlert aria-hidden="true" className="size-4" />
                  ) : (
                    <CheckCircle2 aria-hidden="true" className="size-4" />
                  )}
                  {status.requirement ? copy.billingMissing : copy.billingReady}
                </p>
                {waitingBilling && status.requirement && (
                  <div className="flex flex-col gap-2">
                    <p className="text-xs leading-5 text-neutral-600">{copy.waitingBilling}</p>
                    <Button
                      size="xs"
                      variant="outline-secondary"
                      className="self-start"
                      onClick={() => {
                        if (waitingSince) billingSavedSince(waitingSince);
                        setSetupDismissed(false);
                        setWaitingSince(null);
                      }}
                    >
                      {copy.checkAgain}
                    </Button>
                  </div>
                )}
                {!waitingBilling && status.requirement && setupDismissed && (
                  <Button
                    size="xs"
                    variant="outline-secondary"
                    className="self-start"
                    onClick={() => setSetupDismissed(false)}
                  >
                    {t(
                      `documentRepository.legacy.estamp.${status.requirement === 'npwp' ? 'addNpwp' : 'setupBilling'}.action`,
                    )}
                  </Button>
                )}
                <p className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 font-medium">
                    <Stamp aria-hidden="true" className="text-link size-4" />
                    {paying ? copy.paying : copy.remaining(status.credits)}
                  </span>
                  <Button
                    size="xs"
                    variant="outline-primary"
                    disabled={Boolean(status.requirement) || paying}
                    onClick={() => setBuyOpen(true)}
                  >
                    {copy.topUp}
                  </Button>
                </p>
              </>
            )}
          </section>

          {/* "Set stamp position on the preview" */}
          <section className="flex flex-col gap-3 text-sm">
            <div className="flex gap-2">
              <select
                aria-label={copy.onPage(page + 1)}
                value={page}
                onChange={(event) => setPage(Number(event.target.value))}
                className="h-9 rounded-lg border border-neutral-200 bg-white px-2"
              >
                {Array.from({ length: pageCount }, (_, index) => (
                  <option key={index} value={index}>
                    {copy.onPage(index + 1)}
                  </option>
                ))}
              </select>
              <Button
                variant="outline-primary"
                size="sm"
                className="h-9 flex-1"
                disabled={step !== 1}
                onClick={addStamp}
              >
                <Plus aria-hidden="true" className="size-4" />
                {copy.addStamp}
              </Button>
            </div>
            <p className="text-xs leading-5 text-neutral-500">{copy.addStampHint}</p>
            {boxes.length ? (
              <ul className="flex flex-col gap-1">
                <li className="font-medium">{copy.stampsPlaced(boxes.length)}</li>
                {Array.from(new Set(boxes.map((box) => box.page)))
                  .sort((a, b) => a - b)
                  .map((pageIndex) => (
                    <li key={pageIndex} className="text-xs text-neutral-600">
                      {copy.onPage(pageIndex + 1)} ·{' '}
                      {boxes.filter((box) => box.page === pageIndex).length}×
                    </li>
                  ))}
              </ul>
            ) : (
              <p className="text-xs text-neutral-500">{copy.noStamps}</p>
            )}
            {missing > 0 && step === 1 && (
              <p className="bg-warning-50 text-warning-700 rounded-lg px-3 py-2 text-xs">
                {copy.notEnough(missing)}
              </p>
            )}
            <p className="text-xs leading-5 text-neutral-500">
              {t('documentRepository.legacy.estamp.notes.permanent')}
            </p>
          </section>

          <Button
            variant="primary"
            className="mt-auto"
            disabled={step !== 1 || !boxes.length}
            onClick={() => (missing > 0 ? setBuyOpen(true) : setConfirmOpen(true))}
          >
            {copy.confirmStamp}
          </Button>
        </aside>
      </div>

      <BillingMockSwitcher scope="estamp" />

      <BillingSetupDialog
        requirement={setupRequirement}
        onOpenChange={(open) => !open && setSetupDismissed(true)}
        onConfirm={() => {
          // "Fill billing info in Global Settings (new tab)".
          window.open(`${import.meta.env.BASE_URL}settings/billing`, '_blank', 'noopener');
          setWaitingSince(new Date().toISOString());
        }}
      />
      <BuyEMeteraiDialog open={buyOpen} onOpenChange={setBuyOpen} onPay={pay} />

      <DialogShell
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title={copy.confirmTitle}
        closeLabel={copy.back}
        maxWidth="440px"
        footer={
          <>
            <span />
            <div className="flex gap-3">
              <Button variant="outline-secondary" onClick={() => setConfirmOpen(false)}>
                {copy.back}
              </Button>
              <Button
                variant="primary"
                onClick={() => {
                  setConfirmOpen(false);
                  setOtpOpen(true);
                }}
              >
                {copy.confirmStamp}
              </Button>
            </div>
          </>
        }
      >
        <div className="flex flex-col gap-2 px-6 py-5 text-sm text-neutral-600">
          <p>{copy.confirmBody(boxes.length)}</p>
          <p className="text-xs">{t('documentRepository.legacy.estamp.notes.permanent')}</p>
        </div>
      </DialogShell>

      {/* "Show OTP prompt after the stamp is set" — any 6 digits are accepted in this mock. */}
      <ESignOtpDialog
        open={otpOpen}
        onOpenChange={setOtpOpen}
        onSubmit={verifyOtp}
        onResend={() => undefined}
        isSubmitting={verifying}
        labels={{ title: copy.otpTitle, submit: copy.otpSubmit }}
      />

      {toast && (
        <div
          role="status"
          className="shadow-elevation-2 fixed bottom-6 left-1/2 z-[var(--z-toast)] flex -translate-x-1/2 items-center gap-2 rounded-full bg-neutral-900 px-4 py-2.5 text-sm text-white"
        >
          <CheckCircle2 aria-hidden="true" className="text-success-500 size-4" />
          {toast}
        </div>
      )}
    </div>
  );
}
