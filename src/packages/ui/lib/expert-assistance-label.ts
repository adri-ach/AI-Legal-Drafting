export function translateExpertAssistanceLabel(
  t: (key: string, options: { defaultValue: string }) => string,
  label: string,
): string {
  const key = label
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  return t(`expertAssistanceLabels.${key}`, { defaultValue: label });
}
