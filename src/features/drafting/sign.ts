import type { SignAction, SigningIntent } from './types';

/**
 * The sign and stamp page's preselected action, from the questionnaire's intent. e-Sign wins
 * when both were asked for; the page notes that e-Meterai was requested too.
 */
export function preselectedAction(intent: SigningIntent): SignAction | null {
  if (intent.esign) return 'esign';
  if (intent.emeterai) return 'emeterai';
  return null;
}

/** Publishing goes straight to the sign page only when the questionnaire showed intent. */
export const hasSigningIntent = (intent: SigningIntent) => Boolean(intent.esign || intent.emeterai);
