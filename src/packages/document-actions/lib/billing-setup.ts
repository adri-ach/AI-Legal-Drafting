export type CreditProduct = 'estamp' | 'esign';

export function buildBillingSetupUrl(
  settingsUrl: string,
  setup: {
    requirement: 'billing' | 'npwp';
    userId: number | null;
    companyId: string | number | null;
    returnUrl: string;
  },
): string {
  const url = new URL(settingsUrl);
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password)
    throw new Error('Invalid settings URL');
  const returnUrl = new URL(setup.returnUrl);
  url.searchParams.set(
    setup.requirement === 'billing' ? 'open_payment_methods' : 'open_add_company',
    '1',
  );
  url.searchParams.set('setup_requirement', setup.requirement);
  url.searchParams.delete('document_id');
  url.searchParams.set('billing_resume_id', crypto.randomUUID());
  url.searchParams.set('return_url', returnUrl.href);
  url.searchParams.set('billing_user_id', String(setup.userId));
  url.searchParams.set('billing_company_id', String(setup.companyId));
  return url.href;
}

export function navigateToBillingSetup(url: string): void {
  window.location.assign(url);
}
