import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Button,
  cn,
  CollapsibleContent,
  CollapsibleRoot,
  CollapsibleTrigger,
  DialogShell,
  Input,
  Label,
} from '@business-control-ui/ui';
import { ChevronRightIcon, CloseIcon } from './icons';

const T_PREFIX = 'documentRepository.legacy.estamp.buyDialog';

export const E_METERAI_UNIT_PRICE = 10_000;
const MAX_QUANTITY = 9_999;

const formatRupiah = (amount: number) => `Rp${new Intl.NumberFormat('id-ID').format(amount)}`;

interface BuyEMeteraiDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Called with the chosen quantity; the host redirects to payment. */
  onPay: (quantity: number) => void;
  pending?: boolean;
  retryQuantity?: number;
  payg?: boolean;
}

export function BuyEMeteraiDialog({
  open,
  onOpenChange,
  onPay,
  pending = false,
  retryQuantity,
  payg = false,
}: BuyEMeteraiDialogProps) {
  const { t } = useTranslation();
  const [quantityInput, setQuantityInput] = useState('1');
  const [detailOpen, setDetailOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    setQuantityInput(String(retryQuantity ?? 1));
    setDetailOpen(false);
  }, [open, retryQuantity]);

  const quantity = Number(quantityInput) || 0;
  const stampAmount = quantity * E_METERAI_UNIT_PRICE;
  const fee = payg ? 0 : quantity * 2_000;
  const tax = fee * 0.11;
  const total = stampAmount + fee + tax;

  const handleQuantityChange = (value: string) => {
    const digits = value.replace(/\D/g, '').replace(/^0+/, '');
    setQuantityInput(String(Math.min(Number(digits) || 0, MAX_QUANTITY) || ''));
  };

  const footer = (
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
        variant="default"
        size="md"
        className="rounded-full"
        disabled={quantity < 1 || pending}
        onClick={() => onPay(quantity)}
      >
        {t(retryQuantity ? 'documentRepository.legacy.estamp.retryPayment' : `${T_PREFIX}.payNow`)}
      </Button>
    </>
  );

  return (
    <DialogShell
      open={open}
      onOpenChange={(value) => {
        if (!pending) onOpenChange(value);
      }}
      title={t(`${T_PREFIX}.title`)}
      closeIcon={<CloseIcon className="size-6" />}
      maxWidth="560px"
      footer={footer}
      zClassName="z-[9999]"
    >
      <div className="flex flex-col gap-4 bg-neutral-50 p-6">
        {retryQuantity && (
          <p role="status">{t('documentRepository.legacy.estamp.retryPaymentDescription')}</p>
        )}
        <p className="text-[13px] leading-5 text-neutral-900">
          {t(`${T_PREFIX}.description`, { price: formatRupiah(E_METERAI_UNIT_PRICE) })}
        </p>

        <div className="flex flex-col gap-4 rounded-xl border border-neutral-100 bg-white p-4">
          <div className="flex items-start justify-between gap-6">
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <Label htmlFor="buy-emeterai-quantity" className="text-neutral-500">
                {t(`${T_PREFIX}.quantity`)}
              </Label>
              <Input
                id="buy-emeterai-quantity"
                inputMode="numeric"
                autoComplete="off"
                value={quantityInput}
                disabled={pending || retryQuantity != null}
                onChange={(e) => handleQuantityChange(e.target.value)}
              />
            </div>
            <div className="flex shrink-0 flex-col items-end gap-2">
              <span className="text-[13px] font-medium leading-5 text-neutral-500">
                {t(`${T_PREFIX}.totalAmount`)}
              </span>
              <span className="text-[28px] font-medium leading-9 text-neutral-900">
                {formatRupiah(total)}
              </span>
            </div>
          </div>

          <CollapsibleRoot open={detailOpen} onOpenChange={setDetailOpen}>
            <CollapsibleTrigger className="flex cursor-pointer items-center gap-2 text-[14px] font-medium leading-5 text-neutral-900">
              {t(`${T_PREFIX}.paymentDetail`)}
              <ChevronRightIcon
                className={cn(
                  'size-4 transition-transform',
                  detailOpen ? '-rotate-90' : 'rotate-90',
                )}
              />
            </CollapsibleTrigger>
            <CollapsibleContent>
              <dl className="mt-3 flex flex-col gap-2 border-t border-neutral-100 pt-3 text-[13px] leading-5">
                <div className="flex justify-between">
                  <dt className="text-neutral-500">
                    {t(`${T_PREFIX}.lineItem`, {
                      count: quantity,
                      price: formatRupiah(E_METERAI_UNIT_PRICE),
                    })}
                  </dt>
                  <dd className="text-neutral-900">{formatRupiah(stampAmount)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-neutral-500">{t(`${T_PREFIX}.serviceFee`)}</dt>
                  <dd className="text-neutral-900">{formatRupiah(fee)}</dd>
                </div>
                {!payg && (
                  <div className="flex justify-between">
                    <dt className="text-neutral-500">{t(`${T_PREFIX}.tax`)}</dt>
                    <dd className="text-neutral-900">{formatRupiah(tax)}</dd>
                  </div>
                )}
                <div className="flex justify-between font-medium">
                  <dt className="text-neutral-900">{t(`${T_PREFIX}.totalAmount`)}</dt>
                  <dd className="text-neutral-900">{formatRupiah(total)}</dd>
                </div>
              </dl>
            </CollapsibleContent>
          </CollapsibleRoot>
        </div>
      </div>
    </DialogShell>
  );
}
