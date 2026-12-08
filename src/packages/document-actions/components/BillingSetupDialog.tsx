import { useTranslation } from 'react-i18next';
import { Button, DialogShell } from '@business-control-ui/ui';
import { CloseIcon } from './icons';

const T_PREFIX = 'documentRepository.legacy.estamp';

/** What the user still has to set up in global settings before topping up. */
export type BillingSetupRequirement = 'billing' | 'npwp';

const COPY_KEY: Record<BillingSetupRequirement, string> = {
  billing: 'setupBilling',
  npwp: 'addNpwp',
};

interface BillingSetupDialogProps {
  requirement: BillingSetupRequirement | null;
  onOpenChange: (open: boolean) => void;
  /** Sends the user to the matching global-settings page. */
  onConfirm: (requirement: BillingSetupRequirement) => void;
}

export function BillingSetupDialog({
  requirement,
  onOpenChange,
  onConfirm,
}: BillingSetupDialogProps) {
  const { t } = useTranslation();
  const key = `${T_PREFIX}.${COPY_KEY[requirement ?? 'billing']}`;

  const footer = (
    <Button
      type="button"
      variant="default"
      size="md"
      className="rounded-full"
      onClick={() => requirement && onConfirm(requirement)}
    >
      {t(`${key}.action`)}
    </Button>
  );

  return (
    <DialogShell
      open={requirement !== null}
      onOpenChange={onOpenChange}
      title={t(`${key}.title`)}
      closeIcon={<CloseIcon className="size-6" />}
      maxWidth="480px"
      footer={footer}
      zClassName="z-[9999]"
    >
      <p className="px-6 py-4 text-[13px] leading-5 text-neutral-900">{t(`${key}.description`)}</p>
    </DialogShell>
  );
}
