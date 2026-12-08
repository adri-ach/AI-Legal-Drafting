import type { ReactNode } from 'react';
import { useEffect, useRef, useState } from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import { PatternFormat } from 'react-number-format';
import { useTranslation } from 'react-i18next';
import { match } from 'ts-pattern';
import {
  Button,
  CheckCircleIcon,
  cn,
  FilePdfIcon,
  FormMessage,
  Input,
  Label,
  Select,
} from '@business-control-ui/ui';
import { useDocumentActions } from '../context';
import { useEStampStore } from '../stores/estamp-store';
import { useStampIdentityTypes, useStampDocumentTypes } from '../hooks/use-stamp-types';
import {
  DocumentDetailsIcon,
  EMeteraiFlatIcon,
  EMeteraiStampIcon,
  ErrorCircleRoundedIcon,
  ESignatureFlatIcon,
  ESignatureIcon,
  TrashIcon,
} from './icons';
import { SidebarSkeleton } from './SidebarSkeleton';
import { GuidedSteps } from './GuidedSteps';
import { GUIDED_STEP_LABEL, GUIDED_STEP_ORDER } from '../lib/guided-steps';
import { ModuleCard } from './preview-panel/ModuleCard';
import { useQuota } from '../hooks/use-quota';
import { useCreditBillingSetup } from '../hooks/use-credit-billing-setup';
import type { EstampQueuedDocument } from '../hooks/use-estamp-signing';
import type { StampFormSchemaValues } from '../schemas/estamp';

const T_PREFIX = 'documentRepository.legacy.estamp';

/** "Top Up Credit" / "Complete KYC" inside a gate card. */
const GATE_ACTION_CLASS =
  'border-brand-accent text-link hover:bg-progress-50 shadow-xs min-h-9 w-fit py-2 tracking-[0.15px]';
/** The big "Place e-Meterai" / "Place e-Sign" button. */
const PLACE_BUTTON_CLASS =
  'shadow-xs disabled:text-neutral-350 h-auto w-full px-6 py-4 text-lg font-bold leading-[26px] disabled:border-neutral-200 disabled:opacity-100';

/** Steps of the guided "Add e-Meterai" flow that live in this sidebar. */
export type EStampGuidedStep = 'details' | 'place' | 'sign' | 'save';

/** Stepper position of each guided step. */

/**
 * Which e-Sign gate the guided e-Sign step shows: KYC unfinished → no credit →
 * ready to place. `loading` keeps the button disabled without flashing a gate card.
 */
export type ESignGate = 'loading' | 'kyc' | 'credit' | 'ready';

/** Guided flow: what the optional e-Sign step needs from the hook. */
export interface EStampSignStep {
  gate: ESignGate;
  /** Remaining credits, or credits used on pay-as-you-go. */
  creditCount: number;
  payAsYouGo: boolean;
  onPlace: () => void;
  /** Signing is underway (stamped, waiting on OTP): placements are final. */
  placementLocked?: boolean;
}

interface EStampSidebarProps {
  getScrollTop?: () => number;
  uploadSlot?: ReactNode;
  disablePlacement?: boolean;
  /** Guided flow: render only this step's sections. Omit for the combined panel. */
  guidedStep?: EStampGuidedStep;
  moveAfterSuccess?: boolean;
  /** Guided flow: the files listed under "Documents to stamp"; clicking one switches to it. */
  documents?: EstampQueuedDocument[];
  activeDocumentId?: string | null;
  onSelectDocument?: (id: string) => void;
  onRemoveDocument?: (id: string) => void;
  /** Guided flow: host-rendered "Add more document" control under the list. */
  addMoreSlot?: ReactNode;
  /** Guided flow: bump to force the details card open after the user collapsed it. */
  revealDetails?: number;
  /** Guided flow: the e-Sign step's gate and placement handler. */
  signStep?: EStampSignStep;
  /** Guided e-Sign step: false shows the "add e-Sign?" offer, true the e-Sign card. */
  signChosen?: boolean;
  /** Guided flow: the save step's chosen folder (`null` = My Documents root). */
  saveStep?: { value: string | null; onChange(id: string | null): void };
  /** `cards` renders bare cards for the preview's module panel, which owns the column. */
  layout?: 'column' | 'cards';
  /** Cards layout: × on the e-Meterai card, which closes the module. */
  onCloseModule?: () => void;
}

export function EStampSidebar({
  getScrollTop,
  uploadSlot,
  disablePlacement,
  guidedStep,
  moveAfterSuccess = false,
  documents = [],
  activeDocumentId,
  onSelectDocument,
  onRemoveDocument,
  addMoreSlot,
  revealDetails = 0,
  signStep,
  signChosen = false,
  saveStep,
  layout = 'column',
  onCloseModule,
}: EStampSidebarProps) {
  const { t } = useTranslation();
  const [documentsOpen, setDocumentsOpen] = useState(true);
  const [detailsOpen, setDetailsOpen] = useState(true);
  const [placementOpen, setPlacementOpen] = useState(true);
  const sidebarRef = useRef<HTMLDivElement>(null);
  const credit = useEStampCredit();
  const { saveDestination } = useDocumentActions();

  const { data: documentTypes = [], isLoading: documentTypesLoading } = useStampDocumentTypes();
  const { data: identityTypes = [], isLoading: identityTypesLoading } = useStampIdentityTypes();

  const documentTypeOptions = documentTypes.map((dt) => ({ label: dt.name, value: dt.id }));
  const identityTypeOptions = identityTypes.map((it) => ({ label: it.name, value: it.code }));

  const {
    register,
    control,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext<StampFormSchemaValues>();

  const identityType = watch('identityType');

  // A failed "Continue" must not hide its errors inside a collapsed card.
  useEffect(() => {
    if (revealDetails) setDetailsOpen(true);
  }, [revealDetails, setDetailsOpen]);

  const formFields = (
    <>
      <h4 className="text-[14px] font-medium leading-5 text-neutral-900">
        {t(`${T_PREFIX}.form.documentInfo`)}
      </h4>

      <div className="flex flex-col gap-1.5">
        <Label required>{t(`${T_PREFIX}.form.documentType`)}</Label>
        {documentTypesLoading ? (
          <SidebarSkeleton className="h-10" />
        ) : (
          <Controller
            control={control}
            name="documentType"
            render={({ field }) => (
              <Select
                options={documentTypeOptions}
                value={field.value}
                onValueChange={(v) => {
                  field.onChange(v);
                  setValue('documentName', documentTypes.find((dt) => dt.id === v)?.name ?? '');
                }}
                placeholder={t(`${T_PREFIX}.form.documentTypePlaceholder`)}
              />
            )}
          />
        )}
        <FormMessage>{errors.documentType && t(errors.documentType.message!)}</FormMessage>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label required>{t(`${T_PREFIX}.form.documentNumber`)}</Label>
        <Input
          {...register('documentNumber')}
          placeholder={t(`${T_PREFIX}.form.documentNumberPlaceholder`)}
        />
        <FormMessage>{errors.documentNumber && t(errors.documentNumber.message!)}</FormMessage>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label required>{t(`${T_PREFIX}.form.documentDate`)}</Label>
        <Input type="date" {...register('documentDate')} />
        <FormMessage>{errors.documentDate && t(errors.documentDate.message!)}</FormMessage>
      </div>

      <h4 className="mt-2 text-[14px] font-medium leading-5 text-neutral-900">
        {t(`${T_PREFIX}.form.collectorInfo`)}
      </h4>

      <div className="flex flex-col gap-1.5">
        <Label required>{t(`${T_PREFIX}.form.identityType`)}</Label>
        {identityTypesLoading ? (
          <SidebarSkeleton className="h-10" />
        ) : (
          <Controller
            control={control}
            name="identityType"
            render={({ field }) => (
              <Select
                options={identityTypeOptions}
                value={field.value}
                onValueChange={(value) => {
                  if (value !== field.value) setValue('identityNumber', '');
                  field.onChange(value);
                }}
                placeholder={t(`${T_PREFIX}.form.identityTypePlaceholder`)}
              />
            )}
          />
        )}
        <FormMessage>{errors.identityType && t(errors.identityType.message!)}</FormMessage>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label required>{t(`${T_PREFIX}.form.identityNumber`)}</Label>
        {match(identityType)
          .with('NPWP', () => (
            <Controller
              control={control}
              name="identityNumber"
              render={({ field }) => (
                <div
                  className={cn(
                    'flex items-center gap-2 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm transition-colors focus-within:border-neutral-600',
                    errors.identityNumber && 'border-error-500!',
                  )}
                >
                  <PatternFormat
                    format="##.###.###.#-###.###"
                    mask="_"
                    value={field.value}
                    onValueChange={(values) => field.onChange(values.formattedValue)}
                    placeholder={t(`${T_PREFIX}.form.identityNumberPlaceholder`)}
                    className="w-full bg-transparent text-sm font-normal leading-5 text-neutral-950 outline-none placeholder:text-neutral-500"
                  />
                </div>
              )}
            />
          ))
          .with('KTP', () => (
            <Input
              {...register('identityNumber')}
              placeholder={t(`${T_PREFIX}.form.identityNumberPlaceholder`)}
              className={cn(errors.identityNumber && 'border-error-500!')}
              maxLength={16}
            />
          ))
          .otherwise(() => (
            <Input
              {...register('identityNumber')}
              placeholder={t(`${T_PREFIX}.form.identityNumberPlaceholder`)}
              className={cn(errors.identityNumber && 'border-error-500!')}
            />
          ))}
        <FormMessage>{errors.identityNumber && t(errors.identityNumber.message!)}</FormMessage>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label required>{t(`${T_PREFIX}.form.identityName`)}</Label>
        <Input
          {...register('identityName')}
          placeholder={t(`${T_PREFIX}.form.identityNamePlaceholder`)}
        />
        <FormMessage>{errors.identityName && t(errors.identityName.message!)}</FormMessage>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label required>{t(`${T_PREFIX}.form.location`)}</Label>
        <Input {...register('location')} placeholder={t(`${T_PREFIX}.form.locationPlaceholder`)} />
        <FormMessage>{errors.location && t(errors.location.message!)}</FormMessage>
      </div>
    </>
  );

  const documentsCard = documents.length > 0 && (
    <ModuleCard
      open={documentsOpen}
      onOpenChange={setDocumentsOpen}
      title={t(`${T_PREFIX}.documentsToStamp`)}
      subtitle={t(`${T_PREFIX}.documentsCount`, { count: documents.length })}
      contentClassName="gap-3 pt-3"
    >
      <ul className="flex flex-col gap-3">
        {documents.map((doc) => (
          <li key={doc.id}>
            <DocumentToStampRow
              documentName={doc.name}
              active={doc.id === activeDocumentId}
              incomplete={doc.incomplete}
              onSelect={onSelectDocument ? () => onSelectDocument(doc.id) : undefined}
              onRemove={onRemoveDocument ? () => onRemoveDocument(doc.id) : undefined}
            />
          </li>
        ))}
      </ul>
      {addMoreSlot}
    </ModuleCard>
  );

  /** `pinned`: the guided step's card, always open with no × (per design). */
  const placementCard = (title: string, pinned = false) => (
    <ModuleCard
      open={pinned || placementOpen}
      onOpenChange={setPlacementOpen}
      collapsible={!pinned}
      title={title}
      icon={<EMeteraiFlatIcon />}
      headerExtra={<CreditRemainingLink credit={credit} />}
      onClose={pinned ? undefined : onCloseModule}
      contentClassName="gap-6 pt-6"
    >
      <PlacementSection
        credit={credit}
        getScrollTop={getScrollTop}
        disablePlacement={disablePlacement}
      />
    </ModuleCard>
  );

  if (guidedStep) {
    const steps: EStampGuidedStep[] = moveAfterSuccess
      ? ['place', 'details', 'save']
      : !signStep
        ? ['place', 'details']
        : saveStep
          ? GUIDED_STEP_ORDER
          : GUIDED_STEP_ORDER.filter((step) => step !== 'save');
    const cards = (
      <>
        <GuidedSteps
          compact
          current={steps.indexOf(guidedStep)}
          steps={steps.map((step) =>
            t(
              moveAfterSuccess && step === 'save'
                ? 'documentRepository.preview.moveDocument.title'
                : `${T_PREFIX}.steps.${GUIDED_STEP_LABEL[step]}`,
            ),
          )}
          className="rounded-lg bg-white px-4 py-3"
        />
        {documents.length > 1 && documentsCard}
        {guidedStep === 'details' ? (
          <ModuleCard
            open
            onOpenChange={setDetailsOpen}
            collapsible={false}
            title={t(`${T_PREFIX}.documentDetailsTitle`)}
            icon={<DocumentDetailsIcon />}
            contentClassName="gap-4 pt-4"
          >
            {formFields}
          </ModuleCard>
        ) : guidedStep === 'place' ? (
          placementCard(t(`${T_PREFIX}.steps.addStamp`), true)
        ) : guidedStep === 'save' ? (
          saveStep &&
          saveDestination && (
            <ModuleCard
              open
              onOpenChange={() => {}}
              collapsible={false}
              title={t(`${T_PREFIX}.save.title`)}
              icon={<DocumentDetailsIcon />}
              contentClassName="gap-1.5 pt-6"
            >
              <Label>{t(`${T_PREFIX}.save.destination`)}</Label>
              {saveDestination.field(saveStep)}
            </ModuleCard>
          )
        ) : !signChosen ? (
          <ModuleCard
            open
            onOpenChange={() => {}}
            collapsible={false}
            title={t(`${T_PREFIX}.esign.offer.title`)}
            icon={<CheckCircleIcon className="text-success-600" />}
          >
            <p className="mt-2 text-sm leading-5 text-neutral-600">
              {t(`${T_PREFIX}.esign.offer.description`)}
            </p>
          </ModuleCard>
        ) : signStep ? (
          <ESignStepCard signStep={signStep} disablePlacement={disablePlacement} pinned />
        ) : null}
        {credit.dialogs}
      </>
    );
    if (layout === 'cards') return cards;

    // Guided flow: floating cards on the same grey canvas as the PDF preview.
    return (
      <div
        ref={sidebarRef}
        className="flex w-[400px] shrink-0 flex-col gap-6 overflow-y-auto bg-[rgba(98,116,142,0.1)] p-4"
      >
        {cards}
      </div>
    );
  }

  if (layout === 'cards') {
    return (
      <>
        {uploadSlot && <div className="rounded-lg bg-white p-4">{uploadSlot}</div>}
        {placementCard(t(`${T_PREFIX}.title`))}
        <ModuleCard
          open={detailsOpen}
          onOpenChange={setDetailsOpen}
          title={t(`${T_PREFIX}.documentDetails`)}
          contentClassName="gap-4 pt-4"
        >
          {formFields}
        </ModuleCard>
        {credit.dialogs}
      </>
    );
  }

  return (
    <div
      ref={sidebarRef}
      className="flex w-[393px] shrink-0 flex-col overflow-y-auto border-r border-neutral-100"
    >
      {uploadSlot && <div className="border-b border-neutral-100 p-6">{uploadSlot}</div>}

      <div className="flex flex-col gap-4 border-b border-neutral-100 px-6 py-4">
        <CreditRemainingLink credit={credit} />
        <PlacementSection
          credit={credit}
          getScrollTop={getScrollTop}
          disablePlacement={disablePlacement}
        />
      </div>
      {credit.dialogs}

      {/* Document detail form */}
      <div className="flex flex-col gap-4 px-6 py-4">
        <h3 className="text-[14px] font-medium leading-5 text-neutral-900">
          {t(`${T_PREFIX}.documentDetails`)}
        </h3>
        {formFields}
      </div>
    </div>
  );
}

interface DocumentToStampRowProps {
  documentName: string;
  active: boolean;
  /** Not the active file and no stamp placed yet: flagged so users can find what blocks them. */
  incomplete?: boolean;
  onSelect?: () => void;
  onRemove?: () => void;
}

function DocumentToStampRow({
  documentName,
  active,
  incomplete,
  onSelect,
  onRemove,
}: DocumentToStampRowProps) {
  const { t } = useTranslation();

  return (
    <div
      className={cn(
        'group flex items-center gap-2 rounded-lg border transition-colors',
        active
          ? 'border-brand-accent/50 bg-progress-50'
          : incomplete
            ? 'border-error-500 bg-error-50'
            : 'border-transparent bg-neutral-100 hover:bg-neutral-200',
      )}
    >
      <button
        type="button"
        onClick={onSelect}
        disabled={!onSelect || active}
        aria-current={active ? 'true' : undefined}
        className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-lg py-2.5 pl-3 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-300 disabled:cursor-default"
      >
        <FilePdfIcon className="size-6 shrink-0" aria-hidden />
        <span
          className="min-w-0 flex-1 truncate text-sm leading-5 text-neutral-800"
          title={documentName}
        >
          {documentName}
        </span>
        {incomplete && (
          <span className="text-error-600 shrink-0 text-xs font-medium leading-4">
            {t(`${T_PREFIX}.documentIncomplete`)}
          </span>
        )}
      </button>
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          aria-label={t(`${T_PREFIX}.removeDocument`, { name: documentName })}
          className="mr-2 flex size-6 shrink-0 cursor-pointer items-center justify-center rounded text-neutral-500 opacity-0 transition-opacity hover:text-neutral-900 focus:opacity-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-300 group-hover:opacity-100"
        >
          <TrashIcon className="size-4" />
        </button>
      )}
    </div>
  );
}

type EStampCredit = ReturnType<typeof useEStampCredit>;

/**
 * e-Meterai balance plus the top-up gate shared by the credit link and the
 * "Top Up Credit" button: billing method → NPWP → buy dialog.
 */
function useEStampCredit() {
  const { eMeteraiRemaining: remaining, isStampLoading: isLoading } = useQuota();
  const setup = useCreditBillingSetup('estamp');
  return {
    remaining,
    isLoading,
    hasCredits: remaining > 0,
    openTopUp: setup.openTopUp,
    openSubscription: setup.openSubscription,
    dialogs: setup.dialogs,
  };
}

function CreditRemainingLink({ credit }: { credit: EStampCredit }) {
  const { t } = useTranslation();

  if (credit.isLoading) return <SidebarSkeleton className="h-5 w-36" />;

  return (
    <button
      type="button"
      onClick={credit.openSubscription}
      disabled={credit.isLoading}
      className="text-link hover:text-link-hover cursor-pointer rounded text-left text-sm leading-5 underline focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-300 disabled:cursor-default"
    >
      {t(`${T_PREFIX}.creditRemainingLink`, {
        credits: credit.remaining,
      })}
    </button>
  );
}

interface PlacementSectionProps {
  credit: EStampCredit;
  getScrollTop?: () => number;
  disablePlacement?: boolean;
}

function PlacementSection({ credit, getScrollTop, disablePlacement }: PlacementSectionProps) {
  const { t } = useTranslation();
  const currentPage = useEStampStore((s) => s.currentPage);
  const addPosition = useEStampStore((s) => s.addPosition);

  const handleAddStamp = () => {
    const scrollTop = getScrollTop?.() ?? 0;
    addPosition(currentPage, scrollTop);
  };

  if (credit.isLoading) return <SidebarSkeleton className="h-40" />;

  return (
    <>
      {!credit.hasCredits && (
        <div className="flex flex-col gap-3 rounded-lg border border-neutral-200 bg-neutral-100 py-3 pl-4 pr-3">
          <ErrorCircleRoundedIcon className="size-6 shrink-0 text-neutral-500" aria-hidden />
          <div className="flex flex-col gap-1">
            <p className="text-sm font-medium leading-[18px] tracking-[0.15px] text-neutral-800">
              {t(`${T_PREFIX}.noCredit.title`)}
            </p>
            <p className="text-xs leading-4 text-neutral-600">
              {t(`${T_PREFIX}.noCredit.description`)}
            </p>
          </div>
          <Button
            type="button"
            variant="outline-primary"
            size="sm"
            className={GATE_ACTION_CLASS}
            onClick={credit.openTopUp}
          >
            {t(`${T_PREFIX}.noCredit.topUp`)}
          </Button>
        </div>
      )}

      <Button
        type="button"
        variant="outline-dark"
        size="lg"
        onClick={handleAddStamp}
        disabled={disablePlacement || !credit.hasCredits}
        className={PLACE_BUTTON_CLASS}
      >
        <EMeteraiStampIcon className="size-5" />
        {t(`${T_PREFIX}.placeStamp`)}
      </Button>

      <div className="flex flex-col text-xs leading-[18px] text-neutral-600">
        <p className="font-bold">{t(`${T_PREFIX}.notes.title`)}</p>
        <ul className="list-disc pl-[18px]">
          <li>{t(`${T_PREFIX}.notes.coverage`)}</li>
          <li>{t(`${T_PREFIX}.notes.permanent`)}</li>
        </ul>
      </div>
    </>
  );
}

interface ESignStepCardProps {
  credit?: ReturnType<typeof useCreditBillingSetup>;
  signStep: EStampSignStep;
  disablePlacement?: boolean;
  onClose?: () => void;
  /** Guided flow: always open, no × (per design). */
  pinned?: boolean;
}

/**
 * "Add e-Sign" card: credit link, KYC / no-credit gate, "Place e-Sign" and notes.
 * Shared by the guided e-Meterai flow's sign step and the preview's e-Sign module.
 */
export function ESignStepCard({
  signStep,
  disablePlacement,
  onClose,
  pinned = false,
  credit: suppliedCredit,
}: ESignStepCardProps) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(true);
  const ownCredit = useCreditBillingSetup('esign', !suppliedCredit);
  const credit = suppliedCredit ?? ownCredit;

  return (
    <>
      <ModuleCard
        open={pinned || open}
        onOpenChange={setOpen}
        collapsible={!pinned}
        title={t(`${T_PREFIX}.esign.title`)}
        icon={<ESignatureFlatIcon />}
        headerExtra={<ESignCreditLink signStep={signStep} credit={credit} />}
        onClose={pinned ? undefined : onClose}
        contentClassName="gap-6 pt-6"
      >
        <ESignPlacementSection
          signStep={signStep}
          disablePlacement={disablePlacement}
          credit={credit}
        />
      </ModuleCard>
      {!suppliedCredit && credit.dialogs}
    </>
  );
}

function ESignCreditLink({
  signStep,
  credit,
}: {
  signStep: EStampSignStep;
  credit: ReturnType<typeof useCreditBillingSetup>;
}) {
  const { t } = useTranslation();
  const loading = signStep.gate === 'loading';

  if (loading) return <SidebarSkeleton className="h-5 w-36" />;

  return (
    <>
      <button
        type="button"
        onClick={credit.openTopUp}
        disabled={loading || credit.isLoading}
        className="text-link hover:text-link-hover cursor-pointer rounded text-left text-sm leading-5 underline focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-300 disabled:cursor-default"
      >
        {t(
          signStep.payAsYouGo
            ? `${T_PREFIX}.esign.creditUsedLink`
            : `${T_PREFIX}.creditRemainingLink`,
          {
            credits: signStep.creditCount,
          },
        )}
      </button>
    </>
  );
}

interface ESignPlacementSectionProps {
  credit: ReturnType<typeof useCreditBillingSetup>;
  signStep: EStampSignStep;
  disablePlacement?: boolean;
}

function ESignPlacementSection({ signStep, disablePlacement, credit }: ESignPlacementSectionProps) {
  const { t } = useTranslation();
  const { slots } = useDocumentActions();
  const { gate } = signStep;

  if (gate === 'loading') return <SidebarSkeleton className="h-40" />;

  return (
    <>
      {(gate === 'kyc' || gate === 'credit') && (
        <div className="flex flex-col gap-3 rounded-lg border border-neutral-200 bg-neutral-100 py-3 pl-4 pr-3">
          <ErrorCircleRoundedIcon className="size-6 shrink-0 text-neutral-500" aria-hidden />
          <div className="flex flex-col gap-1">
            <p className="text-sm font-medium leading-[18px] tracking-[0.15px] text-neutral-800">
              {t(`${T_PREFIX}.esign.${gate === 'kyc' ? 'kyc' : 'noCredit'}.title`)}
            </p>
            <p className="text-xs leading-4 text-neutral-600">
              {t(`${T_PREFIX}.esign.${gate === 'kyc' ? 'kyc' : 'noCredit'}.description`)}
            </p>
          </div>
          {gate === 'kyc' ? (
            slots?.kycAction && (
              <Button variant="outline-primary" size="sm" className={GATE_ACTION_CLASS} asChild>
                {slots.kycAction({ label: t(`${T_PREFIX}.esign.kyc.action`) })}
              </Button>
            )
          ) : (
            <Button
              type="button"
              variant="outline-primary"
              size="sm"
              className={GATE_ACTION_CLASS}
              onClick={credit.openTopUp}
              disabled={credit.isLoading}
            >
              {t(`${T_PREFIX}.esign.noCredit.topUp`)}
            </Button>
          )}
        </div>
      )}

      <Button
        type="button"
        variant="outline-dark"
        size="lg"
        onClick={signStep.onPlace}
        disabled={disablePlacement || signStep.placementLocked || gate !== 'ready'}
        className={PLACE_BUTTON_CLASS}
      >
        <ESignatureIcon className="size-5" />
        {t(`${T_PREFIX}.esign.place`)}
      </Button>

      <div className="flex flex-col text-xs leading-[18px] text-neutral-600">
        <p className="font-bold">{t(`${T_PREFIX}.notes.title`)}</p>
        <ul className="list-disc pl-[18px]">
          <li>{t(`${T_PREFIX}.esign.notes.coverage`)}</li>
          <li>{t(`${T_PREFIX}.esign.notes.permanent`)}</li>
        </ul>
      </div>
    </>
  );
}
