import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, cn, DialogShell } from '@business-control-ui/ui';
import { CloseIcon, SignIcon } from './icons';

interface ESignOtpDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (otpCode: string) => void;
  onResend: () => void;
  isSubmitting: boolean;
  errorMessage?: string;
  /** Overrides the default title and submit label, e.g. "Verify e-Meterai". */
  labels?: { title?: string; submit?: string };
}

function formatMmSs(seconds: number): string {
  const m = Math.floor(seconds / 60)
    .toString()
    .padStart(2, '0');
  const s = (seconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

export function ESignOtpDialog({
  open,
  onOpenChange,
  onSubmit,
  onResend,
  isSubmitting,
  errorMessage,
  labels,
}: ESignOtpDialogProps) {
  const { t } = useTranslation();
  const [digits, setDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [resendTimer, setResendTimer] = useState(59);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const otp = digits.join('');

  const startTimer = useCallback(() => {
    setResendTimer(59);
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setResendTimer((prev) => {
        if (prev <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, []);

  useEffect(() => {
    if (open) {
      setDigits(['', '', '', '', '', '']);
      startTimer();
      setTimeout(() => inputRefs.current[0]?.focus(), 50);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [open, startTimer]);

  const handleDigitChange = (index: number, value: string) => {
    const digit = value.replace(/\D/g, '').slice(-1);
    const next = [...digits];
    next[index] = digit;
    setDigits(next);
    if (digit && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      if (digits[index]) {
        const next = [...digits];
        next[index] = '';
        setDigits(next);
      } else if (index > 0) {
        const next = [...digits];
        next[index - 1] = '';
        setDigits(next);
        inputRefs.current[index - 1]?.focus();
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    const next = ['', '', '', '', '', ''];
    for (let i = 0; i < pasted.length; i++) {
      next[i] = pasted[i];
    }
    setDigits(next);
    const lastFilled = Math.min(pasted.length, 5);
    inputRefs.current[lastFilled]?.focus();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length === 6) {
      onSubmit(otp);
    }
  };

  const handleResend = () => {
    onResend();
    startTimer();
  };

  const footer = (
    <>
      <Button
        type="button"
        variant="outline-secondary"
        size="md"
        onClick={() => onOpenChange(false)}
        disabled={isSubmitting}
      >
        {t('documentRepository.legacy.esign.otp.cancel')}
      </Button>
      <Button
        type="submit"
        form="otp-form"
        variant="primary"
        size="md"
        disabled={otp.length !== 6 || isSubmitting}
      >
        <SignIcon className="mr-2 size-4" />
        {isSubmitting
          ? t('documentRepository.legacy.esign.otp.submitting')
          : (labels?.submit ?? t('documentRepository.legacy.esign.otp.submit'))}
      </Button>
    </>
  );

  return (
    <DialogShell
      open={open}
      onOpenChange={onOpenChange}
      title={labels?.title ?? t('documentRepository.legacy.esign.otp.title')}
      closeIcon={<CloseIcon className="size-6" />}
      maxWidth="506px"
      footer={footer}
      zClassName="z-[9999]"
      contentProps={{ onInteractOutside: (e) => e.preventDefault() }}
    >
      <form id="otp-form" onSubmit={handleSubmit} className="flex flex-col gap-6 p-6">
        <div className="flex flex-col gap-2 text-neutral-900">
          <h3 className="text-[16px] font-medium leading-[22px] tracking-[0.15px]">
            {t(
              errorMessage
                ? 'documentRepository.legacy.esign.otp.headingError'
                : 'documentRepository.legacy.esign.otp.headingDefault',
            )}
          </h3>
          <ul className="list-disc pl-5 text-[13px] leading-5">
            <li>{t('documentRepository.legacy.esign.otp.bulletOtpSent')}</li>
            <li>{t('documentRepository.legacy.esign.otp.bulletValidity')}</li>
          </ul>
        </div>

        <div className="flex flex-col gap-2">
          <p
            className={cn(
              'text-[13px] font-medium leading-5',
              errorMessage ? 'text-error-500' : 'text-neutral-500',
            )}
          >
            {t('documentRepository.legacy.esign.otp.inputLabel')}
          </p>

          <div className="flex gap-2" onPaste={handlePaste}>
            {digits.map((digit, i) => (
              <input
                key={i}
                ref={(el) => {
                  inputRefs.current[i] = el;
                }}
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={1}
                value={digit}
                onChange={(e) => handleDigitChange(i, e.target.value)}
                onKeyDown={(e) => handleKeyDown(i, e)}
                className={cn(
                  'h-10 w-8 rounded-md border bg-white text-center text-[13px] leading-5 text-neutral-900 outline-none transition-colors',
                  errorMessage ? 'border-error-500' : 'border-neutral-200 focus:border-neutral-600',
                )}
              />
            ))}
          </div>

          {errorMessage && (
            <p className="text-error-500 pl-1 text-[11px] font-light leading-4">{errorMessage}</p>
          )}

          <p className="pl-1 text-[11px] font-light leading-4 text-neutral-900">
            {t('documentRepository.legacy.esign.otp.resendPrompt')}{' '}
            <button
              type="button"
              disabled={resendTimer > 0}
              onClick={handleResend}
              className={cn(
                'underline',
                resendTimer > 0 ? 'cursor-not-allowed text-neutral-500' : 'text-brand-600',
              )}
            >
              {resendTimer > 0
                ? `${t('documentRepository.legacy.esign.otp.resend')} ${formatMmSs(resendTimer)}`
                : t('documentRepository.legacy.esign.otp.resend')}
            </button>
          </p>
        </div>
      </form>
    </DialogShell>
  );
}
