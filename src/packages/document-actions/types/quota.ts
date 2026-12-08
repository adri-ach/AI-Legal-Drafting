export interface QuotaItem {
  quotaType: string;
  value: number;
  hasQuota: boolean;
  useQuota: number;
}

export interface QuotaApiResponse {
  status: string;
  data: QuotaItem[];
}

export type PricingModel = 'payg' | 'subscription';

export interface SignatureQuotaResult {
  remaining: number;
  used: number;
}
