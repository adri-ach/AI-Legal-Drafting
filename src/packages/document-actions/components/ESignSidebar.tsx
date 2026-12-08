import type { ReactNode } from 'react';
import { useRef, useState } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Button, FormMessage, Label } from '@business-control-ui/ui';
import { useDocumentActions } from '../context';
import { useESignStore } from '../stores/esign-store';
import { DocumentDetailsIcon, ESignatureIcon, InfoIcon } from './icons';
import { GuidedSteps } from './GuidedSteps';
import { ESignStepCard, type EStampSignStep } from './EStampSidebar';
import { SidebarSkeleton } from './SidebarSkeleton';
import { ModuleCard } from './preview-panel/ModuleCard';
import { useQuota } from '../hooks/use-quota';
import { useCreditBillingSetup } from '../hooks/use-credit-billing-setup';
import { isSafeHttpUrl } from '../lib/url';
import type { ESignFormValues } from '../schemas/esign';

interface ESignSidebarProps {
  step?: 'details' | 'place';
  moveAfterSuccess?: boolean;
  specimenWidth: number;
  specimenHeight: number;
  getScrollTop?: () => number;
  uploadSlot?: ReactNode;
  /** Optional panel (bulk flow) listing the files that will be signed. */
  filesSlot?: ReactNode;
  disablePlacement?: boolean;
  signDocumentId?: string;
  signSource?: 'document' | 'legacy';
  /** `cards` renders one bare card for the preview's module panel, which owns the column. */
  layout?: 'column' | 'cards';
  /** Cards layout: × on the "Add e-Sign" card, which closes the module. */
  onCloseModule?: () => void;
  /** Cards layout: KYC / credit gate shown on the "Add e-Sign" card. */
  signGate?: Omit<EStampSignStep, 'onPlace'>;
}

export function ESignSidebar({
  step,
  moveAfterSuccess = false,
  specimenWidth,
  specimenHeight,
  getScrollTop,
  uploadSlot,
  filesSlot,
  disablePlacement,
  signDocumentId,
  signSource,
  layout = 'column',
  onCloseModule,
  signGate,
}: ESignSidebarProps) {
  const { t } = useTranslation();
  const [detailsOpen, setDetailsOpen] = useState(true);
  const sidebarRef = useRef<HTMLDivElement>(null);
  const { topUpUrl, slots } = useDocumentActions();
  const credit = useCreditBillingSetup();
  const currentPage = useESignStore((s) => s.currentPage);
  const addPosition = useESignStore((s) => s.addPosition);
  const { eSignatureRemaining, eSignatureUsed, pricingModel, isLoading } = useQuota();

  const {
    register,
    formState: { errors },
  } = useFormContext<ESignFormValues>();

  const handleAddSignature = () => {
    const scrollTop = getScrollTop?.() ?? 0;
    addPosition(currentPage, specimenWidth, specimenHeight, scrollTop);
  };

  const creditCount = pricingModel === 'payg' ? eSignatureUsed : eSignatureRemaining;
  const safeTopUpUrl = isSafeHttpUrl(topUpUrl) ? topUpUrl : '#';

  const creditRow = isLoading ? (
    <SidebarSkeleton className="h-7" />
  ) : (
    <div className="flex items-center justify-between gap-2">
      <span className="text-[11px] font-medium leading-4 text-neutral-600">
        {pricingModel === 'payg'
          ? t('documentRepository.legacy.esign.creditUsed')
          : t('documentRepository.legacy.esign.creditRemaining')}{' '}
        <span className="text-[13px] font-normal text-black">{creditCount}</span>
      </span>
      {safeTopUpUrl !== '#' && (
        <Button
          type="button"
          variant="outline-secondary"
          size="xs"
          onClick={credit.openTopUp}
          disabled={credit.isLoading}
        >
          {t('documentRepository.legacy.esign.buyCredits')}
        </Button>
      )}
    </div>
  );

  const infoBanner = (
    <div className="from-brand-50 to-brand-100 flex items-center gap-3 rounded-xl bg-gradient-to-br p-4">
      <InfoIcon className="size-6 shrink-0" />
      <p className="text-[13px] leading-5 text-black">
        {t('documentRepository.legacy.esign.infoBanner')}
      </p>
    </div>
  );

  const placeButton = isLoading ? (
    <SidebarSkeleton className="h-10" />
  ) : (
    <Button
      type="button"
      variant="outline-primary"
      size="md"
      onClick={handleAddSignature}
      disabled={disablePlacement}
      className="w-fit"
    >
      <ESignatureIcon className="size-5" />
      {t('documentRepository.legacy.esign.placeSignature')}
    </Button>
  );

  const locationField = (
    <div className="flex flex-col gap-1.5">
      <Label required>{t('documentRepository.legacy.esign.locationLabel')}</Label>
      <input
        type="text"
        {...register('location')}
        placeholder={t('documentRepository.legacy.esign.locationPlaceholder')}
        className="h-10 w-full rounded-lg border border-neutral-200 bg-white px-3 text-[13px] leading-5 text-neutral-900 outline-none transition-colors placeholder:text-neutral-500 focus:border-neutral-600 disabled:cursor-not-allowed disabled:opacity-50"
      />
      <FormMessage>{errors.location && t(errors.location.message!)}</FormMessage>
    </div>
  );

  const otpBanner = slots?.otpRemovalBanner?.({ documentId: signDocumentId, source: signSource });

  if (step) {
    const content = (
      <>
        <GuidedSteps
          compact
          current={step === 'place' ? 0 : 1}
          steps={(moveAfterSuccess
            ? ['addSign', 'fillLocation', 'save']
            : ['addSign', 'fillLocation']
          ).map((label) =>
            t(
              label === 'save'
                ? 'documentRepository.preview.moveDocument.title'
                : `documentRepository.legacy.esign.steps.${label}`,
            ),
          )}
          className="rounded-lg bg-white px-4 py-3"
        />
        {filesSlot && <div className="rounded-lg bg-white p-4">{filesSlot}</div>}
        {uploadSlot && <div className="rounded-lg bg-white p-4">{uploadSlot}</div>}
        {step === 'details' ? (
          <ModuleCard
            open
            onOpenChange={setDetailsOpen}
            collapsible={false}
            title={t('documentRepository.legacy.esign.documentLocation')}
            icon={<DocumentDetailsIcon />}
            contentClassName="gap-4 pt-4"
          >
            {locationField}
            {otpBanner}
          </ModuleCard>
        ) : (
          <ESignStepCard
            credit={credit}
            signStep={{
              gate: signGate?.gate ?? 'loading',
              creditCount: signGate?.creditCount ?? 0,
              payAsYouGo: signGate?.payAsYouGo ?? false,
              placementLocked: signGate?.placementLocked,
              onPlace: handleAddSignature,
            }}
            disablePlacement={disablePlacement}
            pinned
          />
        )}
        {credit.dialogs}
      </>
    );
    return layout === 'cards' ? (
      content
    ) : (
      <div
        ref={sidebarRef}
        className="flex w-[400px] shrink-0 flex-col gap-6 overflow-y-auto bg-[rgba(98,116,142,0.1)] p-4"
      >
        {content}
      </div>
    );
  }

  if (layout === 'cards') {
    return (
      <>
        {filesSlot && <div className="rounded-lg bg-white p-4">{filesSlot}</div>}
        {uploadSlot && <div className="rounded-lg bg-white p-4">{uploadSlot}</div>}
        <ESignStepCard
          credit={credit}
          signStep={{
            gate: signGate?.gate ?? 'loading',
            creditCount: signGate?.creditCount ?? 0,
            payAsYouGo: signGate?.payAsYouGo ?? false,
            placementLocked: signGate?.placementLocked,
            onPlace: handleAddSignature,
          }}
          disablePlacement={disablePlacement}
          onClose={onCloseModule}
        />
        <ModuleCard
          open={detailsOpen}
          onOpenChange={setDetailsOpen}
          title={t('documentRepository.legacy.esign.documentDetails')}
          contentClassName="gap-4 pt-4"
        >
          {locationField}
          {otpBanner}
        </ModuleCard>
        {credit.dialogs}
      </>
    );
  }

  return (
    <div
      ref={sidebarRef}
      className="flex h-full w-[393px] shrink-0 flex-col overflow-y-auto border-r border-neutral-100"
    >
      {filesSlot && <div className="border-b border-neutral-100 p-6">{filesSlot}</div>}
      {uploadSlot && <div className="border-b border-neutral-100 p-6">{uploadSlot}</div>}
      <div className="flex flex-col gap-3 border-b border-neutral-100 p-6">{infoBanner}</div>

      {/* Place signature section */}
      <div className="flex flex-col gap-3 border-b border-neutral-100 px-6 py-4">
        <p className="text-[14px] font-medium leading-5 tracking-[0.1px] text-neutral-600">
          {t('documentRepository.legacy.esign.placeInstruction')}
        </p>
        {placeButton}
        <div className="border-t border-neutral-100 pt-2">{creditRow}</div>
      </div>

      {/* Form section */}
      <div className="flex flex-col gap-3 px-6 py-4">
        <h3 className="text-[14px] font-medium leading-5 text-neutral-900">
          {t('documentRepository.legacy.esign.documentDetails')}
        </h3>
        {locationField}
      </div>

      <div className="flex-1 p-6 pt-0">{otpBanner}</div>
      {credit.dialogs}
    </div>
  );
}
