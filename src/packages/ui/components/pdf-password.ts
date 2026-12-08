import { pdfjs } from 'react-pdf';

/** react-pdf `<Document onPassword>` signature. */
export type PdfPasswordHandler = (
  callback: (password: string | null) => void,
  reason: number,
) => void;

/**
 * Drives react-pdf's password prompt without the infinite re-prompt loop.
 * pdf.js re-invokes `onPassword` whenever the callback runs with a missing or
 * wrong password, so react-pdf's built-in handler looped forever when the user
 * cancelled: `prompt()` returns `null`, `callback(null)` fails, and pdf.js
 * prompts again. Cancelling must NOT call back — we stop and let the host
 * decide what to do (e.g. close the drawer) via `onCancel`.
 */
export function withPdfPasswordPrompt(
  reason: number,
  onSubmit: (password: string) => void,
  onCancel?: () => void,
): void {
  const message =
    reason === pdfjs.PasswordResponses.INCORRECT_PASSWORD
      ? 'Invalid password. Please try again.'
      : 'Enter the password to open this PDF file.';
  const input = window.prompt(message);
  if (input === null) {
    onCancel?.();
    return;
  }
  onSubmit(input);
}
