import { z } from 'zod';

export const esignFormSchema = z.object({
  location: z.string().min(1, 'documentRepository.legacy.esign.validation.locationRequired'),
});

export type ESignFormValues = z.infer<typeof esignFormSchema>;
