/** Default on-page size of a newly placed e-Sign specimen, in display pixels. */
export const SPECIMEN_SIZE = { width: 200, height: 100 } as const;

/** The certificate's base64 specimen as an `<img>` src ('' when there is none). */
export function toSpecimenSrc(base64Specimen: string | undefined): string {
  if (!base64Specimen) return '';
  return base64Specimen.startsWith('data:')
    ? base64Specimen
    : `data:image/png;base64,${base64Specimen}`;
}
