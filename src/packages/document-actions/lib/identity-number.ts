/**
 * Strips all non-digit characters from a string.
 */
export const normalizeToDigits = (value: string): string => {
  return value.replace(/[^\d]/g, '');
};

/**
 * Formats a digit string as NPWP: XX.XXX.XXX.X-XXX.XXX
 * Progressively formats as the user types.
 */
export const formatNpwp = (value: string): string => {
  const digits = normalizeToDigits(value);
  if (digits.length <= 2) return digits;
  if (digits.length <= 5) return `${digits.slice(0, 2)}.${digits.slice(2)}`;
  if (digits.length <= 8) return `${digits.slice(0, 2)}.${digits.slice(2, 5)}.${digits.slice(5)}`;
  if (digits.length <= 9)
    return `${digits.slice(0, 2)}.${digits.slice(2, 5)}.${digits.slice(5, 8)}.${digits.slice(8)}`;
  if (digits.length <= 12)
    return `${digits.slice(0, 2)}.${digits.slice(2, 5)}.${digits.slice(5, 8)}.${digits.slice(8, 9)}-${digits.slice(9)}`;
  return `${digits.slice(0, 2)}.${digits.slice(2, 5)}.${digits.slice(5, 8)}.${digits.slice(8, 9)}-${digits.slice(9, 12)}.${digits.slice(12, 15)}`;
};

/**
 * Validates a NIK (KTP) number.
 * Rules: exactly 16 digits, must not start with 0, must not end with 0000.
 * Returns an i18n translation key suffix or null if valid.
 */
export const validateNik = (value: string): string | null => {
  const digits = normalizeToDigits(value);
  if (digits.length === 0) return null;
  if (digits.length !== 16) return 'nikLength';
  if (digits.startsWith('0')) return 'nikStartsWithZero';
  if (digits.endsWith('0000')) return 'nikEndsWithZeroes';
  return null;
};

/**
 * Validates an NPWP number.
 * Rules: exactly 15 digits when separators are stripped.
 * Returns an i18n translation key suffix or null if valid.
 */
export const validateNpwp = (value: string): string | null => {
  const digits = normalizeToDigits(value);
  if (digits.length === 0) return null;
  if (digits.length !== 15) return 'npwpLength';
  return null;
};
