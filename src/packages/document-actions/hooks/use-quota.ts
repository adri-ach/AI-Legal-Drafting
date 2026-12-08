import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useDocumentActions } from '../context';
import {
  fetchStampQuota,
  fetchSignatureQuota,
  fetchSubscriptionStatus,
  isPayAsYouGo,
} from '../api/quota-api';
import type { PricingModel } from '../types/quota';

export const quotaKeys = {
  stamp: () => ['document-actions', 'quota', 'stamp'] as const,
  signature: () => ['document-actions', 'quota', 'signature'] as const,
  subscriptionStatus: () => ['document-actions', 'quota', 'subscription-status'] as const,
};

export function useQuota() {
  const { integrations, actor } = useDocumentActions();

  const stamp = useQuery({
    queryKey: quotaKeys.stamp(),
    queryFn: () => fetchStampQuota(integrations.globalSettingsApi),
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: 'always',
    retry: 1,
  });

  const signature = useQuery({
    queryKey: quotaKeys.signature(),
    queryFn: () => fetchSignatureQuota(integrations.globalSettingsApi),
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: 'always',
    retry: 1,
  });

  const subscription = useQuery({
    queryKey: [...quotaKeys.subscriptionStatus(), actor.userId, actor.companyId],
    queryFn: () =>
      fetchSubscriptionStatus(integrations.subscriptionApi, actor.userId!, actor.companyId!),
    staleTime: 5 * 60 * 1000,
    retry: 1,
    enabled: actor.userId != null && actor.companyId != null,
  });

  return useMemo(() => {
    const pricingModel: PricingModel =
      subscription.data && isPayAsYouGo(subscription.data.plan_code ?? '')
        ? 'payg'
        : 'subscription';
    return {
      eMeteraiRemaining: stamp.data ?? 0,
      isStampLoading: stamp.isLoading,
      eSignatureRemaining: signature.data?.remaining ?? 0,
      eSignatureUsed: signature.data?.used ?? 0,
      pricingModel,
      planCode: subscription.data?.plan_code ?? '',
      hasBillingMethod: subscription.data?.verified_billing_info === true,
      isBillingLoading: subscription.isLoading,
      isBillingError: subscription.isError,
      isLoading: stamp.isLoading || signature.isLoading || subscription.isLoading,
    };
  }, [
    stamp.data,
    stamp.isLoading,
    signature.data,
    signature.isLoading,
    subscription.data,
    subscription.isLoading,
    subscription.isError,
  ]);
}
