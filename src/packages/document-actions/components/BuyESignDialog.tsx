import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Button,
  Checkbox,
  CollapsibleContent,
  CollapsibleRoot,
  CollapsibleTrigger,
  DialogShell,
  Input,
  Label,
} from '@business-control-ui/ui';
import { CloseIcon } from './icons';

const T_PREFIX = 'documentRepository.legacy.esign.buyDialog';
const formatRupiah = (value: number) => `Rp${new Intl.NumberFormat('id-ID').format(value)}`;

interface BuyESignDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onPay: (selection: { quantity: number; addKyc: boolean }) => void;
  payg: boolean;
  setupMandatory: boolean;
  existingQuota: number;
  pending?: boolean;
  retryPurchase?: { quantity: number; addKyc: boolean };
  isLoading?: boolean;
  isError?: boolean;
  onRetry?: () => void;
}

export function BuyESignDialog({
  open,
  onOpenChange,
  onPay,
  payg,
  setupMandatory,
  existingQuota,
  pending = false,
  isLoading = false,
  isError = false,
  onRetry,
  retryPurchase,
}: BuyESignDialogProps) {
  const { t } = useTranslation();
  const [quantityInput, setQuantityInput] = useState('1');
  const [addKyc, setAddKyc] = useState(true);
  const [detailsOpen, setDetailsOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    setQuantityInput(String(retryPurchase?.quantity ?? 1));
    setAddKyc(retryPurchase?.addKyc ?? true);
    setDetailsOpen(false);
  }, [open, retryPurchase]);

  const quantity = payg ? 1 : Number(quantityInput);
  const includeSetup = payg || setupMandatory || addKyc;
  const setupAmount = includeSetup ? 12_000 : 0;
  const usageAmount = payg
    ? 0
    : Number.isSafeInteger(quantity) && quantity > 0
      ? quantity * 3_000
      : 0;
  const taxAmount = (setupAmount + usageAmount) * 0.11;
  const total = setupAmount + usageAmount + taxAmount;
  const canPay =
    !pending &&
    !isLoading &&
    !isError &&
    Number.isSafeInteger(quantity) &&
    quantity > 0 &&
    Number.isSafeInteger(setupAmount + usageAmount);

  return (
    <DialogShell
      open={open}
      onOpenChange={(value) => {
        if (!pending) onOpenChange(value);
      }}
      title={t(`${T_PREFIX}.title`)}
      closeIcon={<CloseIcon className="size-6" />}
      maxWidth="560px"
      zClassName="z-[9999]"
      footer={
        <>
          <Button
            type="button"
            variant="outline-secondary"
            size="md"
            disabled={pending}
            onClick={() => onOpenChange(false)}
          >
            {t(`${T_PREFIX}.decline`)}
          </Button>
          <Button
            type="button"
            size="md"
            className="rounded-full"
            disabled={!canPay}
            onClick={() => onPay({ quantity, addKyc: includeSetup })}
          >
            {t(
              retryPurchase
                ? 'documentRepository.legacy.estamp.retryPayment'
                : `${T_PREFIX}.payNow`,
            )}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4 bg-neutral-50 p-6">
        {retryPurchase && (
          <p role="status">{t('documentRepository.legacy.estamp.retryPaymentDescription')}</p>
        )}
        <p className="text-[13px] leading-5 text-neutral-900">{t(`${T_PREFIX}.description`)}</p>
        {isLoading ? (
          <p role="status">{t(`${T_PREFIX}.loading`)}</p>
        ) : isError ? (
          <div role="alert" className="flex items-center gap-3">
            <span>{t(`${T_PREFIX}.loadError`)}</span>
            {onRetry && (
              <Button type="button" variant="outline-secondary" size="sm" onClick={onRetry}>
                {t(`${T_PREFIX}.retry`)}
              </Button>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-4 rounded-xl border border-neutral-100 bg-white p-4">
            {!payg && (
              <div className="flex flex-col gap-2">
                <Label htmlFor="buy-esign-quantity">{t(`${T_PREFIX}.quantity`)}</Label>
                <Input
                  id="buy-esign-quantity"
                  inputMode="numeric"
                  autoComplete="off"
                  value={quantityInput}
                  disabled={pending || !!retryPurchase}
                  onChange={(event) =>
                    setQuantityInput(event.target.value.replace(/\D/g, '').replace(/^0+/, ''))
                  }
                />
                {!setupMandatory && (
                  <label className="flex items-center gap-2 text-sm">
                    <Checkbox
                      checked={addKyc}
                      disabled={pending || !!retryPurchase}
                      onChange={setAddKyc}
                      aria-label={t(`${T_PREFIX}.addKyc`)}
                    />
                    {t(`${T_PREFIX}.addKyc`)}
                  </label>
                )}
              </div>
            )}
            <div className="flex justify-between gap-3">
              <span className="text-sm text-neutral-500">{t(`${T_PREFIX}.totalAmount`)}</span>
              <span className="text-xl font-medium">{formatRupiah(total)}</span>
            </div>
            {payg && <p className="text-xs text-neutral-600">{t(`${T_PREFIX}.paygNote`)}</p>}
            <CollapsibleRoot open={detailsOpen} onOpenChange={setDetailsOpen}>
              <CollapsibleTrigger className="cursor-pointer text-sm font-medium">
                {t(`${T_PREFIX}.paymentDetail`)}
              </CollapsibleTrigger>
              <CollapsibleContent>
                <dl className="mt-3 flex flex-col gap-2 border-t border-neutral-100 pt-3 text-sm">
                  <div className="flex justify-between">
                    <dt>{t(`${T_PREFIX}.setup`)}</dt>
                    <dd>{formatRupiah(setupAmount)}</dd>
                  </div>
                  {!payg && (
                    <div className="flex justify-between">
                      <dt>{t(`${T_PREFIX}.usage`, { count: quantity })}</dt>
                      <dd>{formatRupiah(usageAmount)}</dd>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <dt>{t(`${T_PREFIX}.tax`)}</dt>
                    <dd>{formatRupiah(taxAmount)}</dd>
                  </div>
                </dl>
              </CollapsibleContent>
            </CollapsibleRoot>
            {existingQuota > 0 && (
              <p className="text-xs text-neutral-600">{t(`${T_PREFIX}.existingSignature`)}</p>
            )}
          </div>
        )}
      </div>
    </DialogShell>
  );
}
