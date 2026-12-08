import { z } from 'zod';
import { createJsonClient } from './json-client';

const idSchema = z
  .union([z.string(), z.number()])
  .transform(Number)
  .pipe(z.number().int().positive());
const optionalText = z.string().nullish();
const userSchema = z.object({
  id: idSchema.optional(),
  uid: idSchema.optional(),
  email: optionalText,
});
const companySchema = z.object({
  id: idSchema,
  name: optionalText,
  npwp: optionalText,
  npwp_complete: optionalText,
  npwp16: optionalText,
  nitku: optionalText,
  email: optionalText,
});

export async function fetchActiveActor(authApiBaseUrl: string) {
  const client = createJsonClient(authApiBaseUrl);
  const [userData, companyData] = await Promise.all([
    client.fetch<unknown>('/user'),
    client.fetch<unknown>('/company/'),
  ]);
  const user = userSchema.parse(userData);
  const company = z.object({ company_info: companySchema }).parse(companyData).company_info;
  const userId = user.id ?? user.uid;
  if (userId == null) throw new Error('Missing user identity');
  return {
    userId,
    companyId: company.id,
    email: user.email ?? '',
    company: {
      id: company.id,
      name: company.name ?? '',
      npwp: company.npwp || company.npwp_complete || '',
      npwp16: company.npwp16 ?? undefined,
      nitku: company.nitku ?? undefined,
      email: company.email ?? '',
    },
  };
}

export async function updatePaymentContext(authApiBaseUrl: string, companyId: number | string) {
  await createJsonClient(authApiBaseUrl).fetch('/update-context', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ company_id: companyId }),
  });
}
