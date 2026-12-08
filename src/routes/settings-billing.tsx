import { createRoute } from '@tanstack/react-router';
import { BillingSettingsPage } from '@/features/drafting/pages/BillingSettingsPage';
import { rootRoute } from './__root';

// Stand-in for the real Global Settings app, opened in a new tab from the e-Meterai page.
export const settingsBillingRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/settings/billing',
  component: BillingSettingsPage,
});
