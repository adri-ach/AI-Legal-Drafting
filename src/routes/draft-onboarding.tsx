import { createRoute } from '@tanstack/react-router';
import { parseNewDraftSearch } from '@/features/drafting/search';
import { DraftOnboardingPage } from '@/features/drafting/pages/DraftOnboardingPage';
import { rootRoute } from './__root';

export const draftOnboardingRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/drafts/onboarding',
  validateSearch: parseNewDraftSearch,
  component: function DraftOnboardingRoute() {
    const { folderId, templates } = draftOnboardingRoute.useSearch();
    return <DraftOnboardingPage folderId={folderId ?? null} hasTemplates={templates !== 'none'} />;
  },
});
