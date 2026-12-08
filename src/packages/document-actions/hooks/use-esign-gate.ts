import type { ESignGate } from '../components/EStampSidebar';
import { toSpecimenSrc } from '../lib/esign-specimen';
import { useEsignCertificate } from './use-esign-identity';
import { useQuota } from './use-quota';

/** Uses the existing certificate and quota queries for signing eligibility. */
export function useESignGate(enabled: boolean) {
  const { data: certData, isPending: isCertificatePending } = useEsignCertificate(enabled);
  const isKycVerified = certData?.data != null;
  const { eSignatureRemaining, eSignatureUsed, pricingModel, isLoading } = useQuota();

  const payAsYouGo = pricingModel === 'payg';
  const isQuotaEmpty = !payAsYouGo && eSignatureRemaining === 0;

  const gate: ESignGate = isCertificatePending
    ? 'loading'
    : !isKycVerified
      ? 'kyc'
      : isLoading
        ? 'loading'
        : isQuotaEmpty
          ? 'credit'
          : 'ready';

  return {
    gate,
    creditCount: payAsYouGo ? eSignatureUsed : eSignatureRemaining,
    payAsYouGo,
    specimen: toSpecimenSrc(certData?.data?.base64Speciment),
  };
}
