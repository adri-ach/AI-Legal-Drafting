import { z } from 'zod';

export const placementDraftSchema = z.object({
  positions: z.array(
    z.object({
      id: z.number().int().positive(),
      page: z.number().int().positive(),
      x: z.number().nonnegative(),
      y: z.number().nonnegative(),
      width: z.number().positive(),
      height: z.number().positive(),
    }),
  ),
  currentPage: z.number().int().positive(),
  pdfDimensions: z
    .object({
      originalWidth: z.number().positive(),
      originalHeight: z.number().positive(),
      displayWidth: z.number().positive(),
      displayHeight: z.number().positive(),
    })
    .nullable(),
});

export function readStored<T>(key: string, schema: z.ZodType<T>): T | null {
  try {
    const result = schema.safeParse(JSON.parse(localStorage.getItem(key) ?? 'null'));
    return result.success ? result.data : null;
  } catch {
    return null;
  }
}

export function writeStored(key: string, value: unknown) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be blocked or full; the active flow still works in memory.
  }
}
