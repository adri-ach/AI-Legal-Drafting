import { useCallback, useRef, useState } from 'react';
import { withPdfPasswordPrompt, type PdfPasswordHandler } from '@business-control-ui/ui';

export type { PdfPasswordHandler };

/**
 * Captures the password the user types into react-pdf's password prompt so it
 * can be sent to the backend on submit. The prompt fires only for encrypted
 * PDFs, so `password` is '' for normal documents. When the user cancels the
 * prompt, `onCancel` runs (typically closing the drawer) instead of re-prompting.
 */
export function usePdfPassword(onCancel?: () => void): {
  password: string;
  onPassword: PdfPasswordHandler;
  reset: () => void;
} {
  const [password, setPassword] = useState('');
  const cancelRef = useRef(onCancel);
  cancelRef.current = onCancel;

  const onPassword = useCallback<PdfPasswordHandler>((callback, reason) => {
    withPdfPasswordPrompt(
      reason,
      (input) => {
        setPassword(input);
        callback(input);
      },
      () => cancelRef.current?.(),
    );
  }, []);

  const reset = useCallback(() => setPassword(''), []);

  return { password, onPassword, reset };
}
