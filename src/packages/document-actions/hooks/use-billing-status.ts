import { useDocumentActions } from '../context';
import { useQuota } from './use-quota';

export function hasTaxpayerInfo(actor: {
  email?: string;
  company?: {
    npwp?: string | null;
    npwp16?: string | null;
    nitku?: string | null;
    name?: string | null;
  } | null;
}): boolean {
  const company = actor.company;
  return Boolean(
    company?.npwp || company?.npwp16 || (company?.nitku && actor.email && company?.name),
  );
}

export function useBillingStatus() {
  const { actor } = useDocumentActions();
  const { hasBillingMethod, isBillingLoading, isBillingError } = useQuota();
  const hasNpwp = hasTaxpayerInfo(actor);
  return { hasBillingMethod, hasNpwp, isLoading: isBillingLoading, isError: isBillingError };
}
