import { createJsonClient } from './json-client';
import type { QuotaApiResponse, SignatureQuotaResult } from '../types/quota';

const PAY_AS_YOU_GO_PREFIX = 'pay_as_you_go';

interface SubscriptionStatusResponse {
  success: {
    data: {
      plan_code: string;
      status: string;
      verified_billing_info?: boolean;
      [key: string]: unknown;
    };
  };
}

export async function fetchStampQuota(globalSettingsApiBaseUrl: string): Promise<number> {
  const response =
    await createJsonClient(globalSettingsApiBaseUrl).fetch<QuotaApiResponse>('/api/v1/e-meterai');
  const item = response.data[0];
  return item ? item.value - item.useQuota : 0;
}

export async function fetchSignatureQuota(
  globalSettingsApiBaseUrl: string,
): Promise<SignatureQuotaResult> {
  const response =
    await createJsonClient(globalSettingsApiBaseUrl).fetch<QuotaApiResponse>('/api/v1/e-signature');
  const item = response.data[0];
  return item
    ? { remaining: item.value - item.useQuota, used: item.useQuota }
    : { remaining: 0, used: 0 };
}

export async function fetchSubscriptionStatus(
  subscriptionApiBaseUrl: string,
  userId: number,
  companyId: number | string,
): Promise<SubscriptionStatusResponse['success']['data']> {
  const response = await createJsonClient(subscriptionApiBaseUrl).fetch<SubscriptionStatusResponse>(
    `/api/v1/subscriptions/${userId}/${companyId}`,
  );
  return response.success.data;
}

export async function fetchSubscriptionPlanCode(
  subscriptionApiBaseUrl: string,
  userId: number,
  companyId: number | string,
): Promise<string> {
  const status = await fetchSubscriptionStatus(subscriptionApiBaseUrl, userId, companyId);
  return status.plan_code ?? '';
}

export function isPayAsYouGo(planCode: string): boolean {
  return planCode.startsWith(PAY_AS_YOU_GO_PREFIX);
}
