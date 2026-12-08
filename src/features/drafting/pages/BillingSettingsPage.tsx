import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { Button, Input, Label } from '@business-control-ui/ui';
import { saveBillingInfo } from '../billing';
import { useStampCopy } from '../stamp-i18n';

/**
 * Mock of Global Settings → Billing, opened in a new tab from the e-Meterai page ("Fill
 * billing info in Global Settings"). Saving tells the stamp page through localStorage.
 */
export function BillingSettingsPage() {
  const { copy } = useStampCopy();
  const [method, setMethod] = useState(copy.billingMethods[0]);
  const [npwp, setNpwp] = useState('');
  const [saved, setSaved] = useState(false);
  return (
    <div className="bg-neutral-75 flex min-h-screen flex-col text-neutral-800">
      <nav className="border-border-subtle border-b bg-white px-8 py-[18px] text-sm font-bold">
        {copy.settingsTitle}
      </nav>
      <main className="mx-auto flex w-full max-w-[560px] flex-col gap-5 p-6">
        <div className="flex flex-col gap-1">
          <h1 className="text-lg font-medium">{copy.billingTitle}</h1>
          <p className="text-sm text-neutral-600">{copy.billingBody}</p>
        </div>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            saveBillingInfo();
            setSaved(true);
          }}
          className="shadow-elevation-1 flex flex-col gap-4 rounded-2xl bg-white p-5"
        >
          <div className="flex flex-col gap-2">
            <Label htmlFor="billing-method">{copy.billingMethod}</Label>
            <select
              id="billing-method"
              value={method}
              onChange={(event) => setMethod(event.target.value)}
              className="h-10 rounded-lg border border-neutral-200 bg-white px-3 text-sm"
            >
              {copy.billingMethods.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="billing-npwp">{copy.npwp}</Label>
            <Input
              id="billing-npwp"
              required
              placeholder="00.000.000.0-000.000"
              value={npwp}
              onChange={(event) => setNpwp(event.target.value)}
            />
          </div>
          <Button type="submit" variant="primary" className="self-end" disabled={!npwp.trim()}>
            {copy.save}
          </Button>
          {saved && (
            <p role="status" className="text-success-700 flex items-center gap-2 text-sm">
              <CheckCircle2 aria-hidden="true" className="size-4" />
              {copy.saved}
            </p>
          )}
        </form>
      </main>
    </div>
  );
}
