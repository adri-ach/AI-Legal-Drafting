import { useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useDocumentActions } from '../context';
import { useBillingStatus, hasTaxpayerInfo } from './use-billing-status';
import { quotaKeys, useQuota } from './use-quota';
import { BillingSetupDialog, type BillingSetupRequirement } from '../components/BillingSetupDialog';
import { BuyEMeteraiDialog } from '../components/BuyEMeteraiDialog';
import { BuyESignDialog } from '../components/BuyESignDialog';
import { createCreditPurchase } from '../api/credit-purchase-api';
import { fetchSubscriptionStatus } from '../api/quota-api';
import { fetchEkycStatus, fetchEsignCertificate } from '../api/esign-identity-api';
import {
  buildBillingSetupUrl,
  navigateToBillingSetup,
  type CreditProduct,
} from '../lib/billing-setup';
import { isSafeHttpUrl } from '../lib/url';

export function useCreditBillingSetup(product: CreditProduct = 'esign', enabled = true) {
  const config = useDocumentActions();
  const configRef = useRef(config);
  configRef.current = config;
  const { t } = useTranslation();
  const client = useQueryClient();
  const { hasBillingMethod, hasNpwp, isLoading, isError } = useBillingStatus();
  const { planCode, eSignatureRemaining, eMeteraiRemaining } = useQuota();
  const [requirement, setRequirement] = useState<BillingSetupRequirement | null>(null);
  const [buyOpen, setBuyOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [pendingInvoice, setPendingInvoice] = useState<{
    url: string;
    quantity: number;
    addKyc: boolean;
    userId: number;
    companyId: string | number;
  } | null>(null);
  const purchasing = useRef(false);
  const [signatureInfo, setSignatureInfo] = useState({
    loading: true,
    error: false,
    mandatory: true,
  });
  const [retry, setRetry] = useState(0);
  const [setupResult, setSetupResult] = useState(() => {
    const url = new URL(window.location.href);
    const setupProduct = url.searchParams.get('setup_product') ?? url.searchParams.get('action');
    return setupProduct === product ? url.searchParams.get('billing_setup_result') : null;
  });
  const payg = Boolean(
    planCode?.startsWith('pay_as_you_go') && !planCode.startsWith('pay_as_you_go_pre_paid'),
  );

  useEffect(() => {
    if (!enabled || !setupResult) return;
    const url = new URL(window.location.href);
    const previousRequirement = url.searchParams.get('setup_requirement');
    const clearSetupReturn = () => {
      const currentUrl = new URL(window.location.href);
      ['billing_resume_id', 'setup_requirement', 'billing_setup_result', 'setup_product'].forEach(
        (key) => currentUrl.searchParams.delete(key),
      );
      window.history.replaceState(window.history.state, '', currentUrl.href);
      setSetupResult(null);
    };
    if (setupResult !== 'saved') {
      if (
        setupResult === 'cancelled' &&
        (previousRequirement === 'billing' || previousRequirement === 'npwp')
      )
        setRequirement(previousRequirement);
      clearSetupReturn();
      return;
    }
    let active = true;
    const complete = async () => {
      try {
        const current = configRef.current;
        const actor = current.refreshActor ? await current.refreshActor() : current.actor;
        if (actor.userId == null || actor.companyId == null) throw new Error('Missing account');
        const status = await client.fetchQuery({
          queryKey: [...quotaKeys.subscriptionStatus(), actor.userId, actor.companyId],
          queryFn: () =>
            fetchSubscriptionStatus(
              current.integrations.subscriptionApi,
              actor.userId!,
              actor.companyId!,
            ),
          staleTime: 0,
          retry: false,
        });
        if (!active) return;
        const missing = !status.verified_billing_info
          ? 'billing'
          : !hasTaxpayerInfo(actor)
            ? 'npwp'
            : null;
        if (missing) setRequirement(missing);
        else setBuyOpen(true);
        clearSetupReturn();
      } catch {
        if (active) {
          configRef.current.toast.error(t('documentRepository.legacy.estamp.billingStatusError'));
          clearSetupReturn();
        }
      }
    };
    void complete();
    return () => {
      active = false;
    };
  }, [enabled, setupResult, product, client, t]);

  useEffect(() => {
    if (!buyOpen || product !== 'esign') return;
    let active = true;
    setSignatureInfo({ loading: true, error: false, mandatory: true });
    const load = async () => {
      try {
        const current = configRef.current;
        const info = await fetchEkycStatus(current.integrations.ekycApi);
        if (!['unverified', 'failed', 'in_progress', 'verified'].includes(info.status))
          throw new Error('Invalid e-Sign status');
        const certificate =
          info.status === 'verified'
            ? await fetchEsignCertificate(current.integrations.esignApi)
            : null;
        const expired =
          (certificate?.data as { isExpired?: string } | undefined)?.isExpired === '1';
        if (active)
          setSignatureInfo({
            loading: false,
            error: false,
            mandatory: expired || !['verified', 'in_progress'].includes(info.status),
          });
      } catch {
        if (active) setSignatureInfo({ loading: false, error: true, mandatory: true });
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [buyOpen, product, retry]);

  const openSettings = (url: string) => {
    if (isSafeHttpUrl(url)) window.open(url, '_blank', 'noopener,noreferrer');
  };
  const passesSetupGate = () => {
    if (isLoading) return false;
    if (isError) {
      config.toast.error(t('documentRepository.legacy.estamp.billingStatusError'));
      void client.invalidateQueries({ queryKey: quotaKeys.subscriptionStatus() });
      return false;
    }
    const missing = !hasBillingMethod ? 'billing' : !hasNpwp ? 'npwp' : null;
    setRequirement(missing);
    return missing === null;
  };
  const openTopUp = () => {
    config.analytics?.setupAction?.('top_up');
    if (passesSetupGate()) setBuyOpen(true);
  };
  const openSubscription = () => {
    config.analytics?.setupAction?.('top_up');
    if (!passesSetupGate()) return;
    if ((eMeteraiRemaining ?? 0) > 0) openSettings(config.topUpUrl);
    else setBuyOpen(true);
  };
  const confirmSetup = (missing: BillingSetupRequirement) => {
    config.analytics?.setupAction?.(missing === 'billing' ? 'manage_billing_info' : 'manage_npwp');
    try {
      if (client.isMutating()) {
        config.toast.error(t('documentRepository.legacy.estamp.setupPendingError'));
        return;
      }
      const returnUrl = new URL(window.location.href);
      ['billing_resume_id', 'setup_requirement', 'billing_setup_result'].forEach((key) =>
        returnUrl.searchParams.delete(key),
      );
      returnUrl.searchParams.set('setup_product', product);
      navigateToBillingSetup(
        buildBillingSetupUrl(missing === 'billing' ? config.topUpUrl : config.manageNpwpUrl, {
          requirement: missing,
          userId: config.actor.userId,
          companyId: config.actor.companyId,
          returnUrl: returnUrl.href,
        }),
      );
      setRequirement(null);
    } catch {
      config.toast.error(t('documentRepository.legacy.estamp.setupNavigationError'));
    }
  };
  const purchase = async (quantity: number, addKyc: boolean) => {
    if (purchasing.current) return;
    config.analytics?.funnelAction?.(product, pendingInvoice ? 'retry_payment' : 'pay_now');
    const paymentWindow = window.open('', '_blank');
    if (!paymentWindow) {
      config.analytics?.funnelAction?.(product, 'payment_handoff', { status: 'FAIL' });
      config.toast.error(t('documentRepository.legacy.estamp.paymentWindowError'));
      return;
    }
    purchasing.current = true;
    paymentWindow.opener = null;
    setPending(true);
    try {
      if (!config.refreshActor || !config.refreshPaymentContext)
        throw new Error('Account refresh unavailable');
      const actor = await config.refreshActor();
      if (
        actor.userId !== config.actor.userId ||
        String(actor.companyId) !== String(config.actor.companyId)
      )
        throw new Error('Account changed');
      if (actor.userId == null || actor.companyId == null) throw new Error('Missing account');
      if (
        pendingInvoice &&
        (actor.userId !== pendingInvoice.userId ||
          String(actor.companyId) !== String(pendingInvoice.companyId))
      )
        throw new Error('Account changed');
      const status = await fetchSubscriptionStatus(
        config.integrations.subscriptionApi,
        actor.userId,
        actor.companyId,
      );
      if (!status.verified_billing_info || !hasTaxpayerInfo(actor))
        throw new Error('Billing setup incomplete');
      const paymentUrl =
        pendingInvoice?.url ??
        (
          await createCreditPurchase(config.integrations.subscriptionApi, {
            product,
            quantity,
            addKyc,
          })
        ).paymentUrl;
      if (!pendingInvoice)
        setPendingInvoice({
          url: paymentUrl,
          quantity,
          addKyc,
          userId: actor.userId,
          companyId: actor.companyId,
        });
      await config.refreshPaymentContext(actor.companyId);
      if (paymentWindow.closed) throw new Error('Payment window closed');
      paymentWindow.location.replace(paymentUrl);
      config.analytics?.funnelAction?.(product, 'payment_handoff', { status: 'SUCCESS' });
      setPendingInvoice(null);
      setBuyOpen(false);
    } catch (error) {
      config.analytics?.funnelAction?.(product, 'payment_handoff', { status: 'FAIL' });
      paymentWindow.close();
      config.toast.error(
        t('documentRepository.legacy.estamp.purchaseError'),
        config.formatError?.(error),
      );
    } finally {
      purchasing.current = false;
      setPending(false);
    }
  };
  const dialogs = (
    <>
      <BillingSetupDialog
        requirement={requirement}
        onOpenChange={(open) => !open && setRequirement(null)}
        onConfirm={confirmSetup}
      />
      {product === 'estamp' ? (
        <BuyEMeteraiDialog
          open={buyOpen}
          onOpenChange={setBuyOpen}
          onPay={(quantity) => void purchase(quantity, false)}
          pending={pending}
          retryQuantity={pendingInvoice?.quantity}
          payg={payg}
        />
      ) : (
        <BuyESignDialog
          open={buyOpen}
          onOpenChange={setBuyOpen}
          onPay={({ quantity, addKyc }) => void purchase(quantity, addKyc)}
          payg={payg}
          setupMandatory={signatureInfo.mandatory}
          existingQuota={eSignatureRemaining ?? 0}
          pending={pending}
          retryPurchase={pendingInvoice ?? undefined}
          isLoading={signatureInfo.loading}
          isError={signatureInfo.error}
          onRetry={() => setRetry((value) => value + 1)}
        />
      )}
    </>
  );
  return { openTopUp, openSubscription, dialogs, isLoading };
}
