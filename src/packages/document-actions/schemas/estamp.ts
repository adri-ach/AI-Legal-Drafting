import { z } from 'zod';
import { normalizeToDigits, validateNik, validateNpwp } from '../lib/identity-number';

const T_PREFIX = 'documentRepository.legacy.estamp';

export const stampFormSchema = z
  .object({
    documentType: z.string().min(1, `${T_PREFIX}.validation.documentTypeRequired`),
    documentName: z.string().min(1, `${T_PREFIX}.validation.documentNameRequired`),
    documentNumber: z.string().min(1, `${T_PREFIX}.validation.documentNumberRequired`),
    documentDate: z.string().min(1, `${T_PREFIX}.validation.documentDateRequired`),
    identityType: z.string().min(1, `${T_PREFIX}.validation.identityTypeRequired`),
    identityNumber: z.string(),
    identityName: z.string().min(1, `${T_PREFIX}.validation.identityNameRequired`),
    location: z.string().min(1, `${T_PREFIX}.validation.locationRequired`),
  })
  .superRefine((data, ctx) => {
    if (!data.identityNumber) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['identityNumber'],
        message: `${T_PREFIX}.validation.identityNumberRequired`,
      });
      return;
    }

    if (data.identityType === 'NPWP') {
      const digits = normalizeToDigits(data.identityNumber);
      const error = validateNpwp(digits);
      if (error) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['identityNumber'],
          message: `${T_PREFIX}.validation.identityNumber.${error}`,
        });
      }
    } else if (data.identityType === 'KTP') {
      const error = validateNik(data.identityNumber);
      if (error) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['identityNumber'],
          message: `${T_PREFIX}.validation.identityNumber.${error}`,
        });
      }
    }
  });

export type StampFormSchemaValues = z.infer<typeof stampFormSchema>;
