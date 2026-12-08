import { z } from 'zod';
import { createJsonClient } from './json-client';
import type { CreditProduct } from '../lib/billing-setup';

export async function createCreditPurchase(
  baseUrl: string,
  { product, quantity, addKyc }: { product: CreditProduct; quantity: number; addKyc: boolean },
): Promise<{ paymentUrl: string }> {
  if (
    !Number.isSafeInteger(quantity) ||
    quantity < 1 ||
    !['estamp', 'esign'].includes(product) ||
    typeof addKyc !== 'boolean'
  ) {
    throw new Error('Invalid purchase');
  }
  const path =
    product === 'estamp'
      ? `/api/v1/e-meterai/addQuota/${quantity}`
      : `/api/v1/e-signature/addQuota/${quantity}/${addKyc}`;
  const response = await createJsonClient(baseUrl).fetch<unknown>(path, { method: 'POST' });
  const { paymentUrl } = z
    .object({ success: z.object({ data: z.object({ paymentUrl: z.string() }) }) })
    .parse(response).success.data;
  const url = new URL(paymentUrl);
  if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password) {
    throw new Error('Invalid payment URL');
  }
  return { paymentUrl: url.href };
}
