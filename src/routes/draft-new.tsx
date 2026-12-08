import { createRoute, redirect } from '@tanstack/react-router';
import { parseNewDraftSearch } from '@/features/drafting/search';
import { rootRoute } from './__root';

// The shared repository page's Create Draft card opens /drafts/new, the route
// document-automation still serves. Here it only forwards to the onboarding, which opens on the
// first-time state (no templates yet) until a template is created.
export const draftNewRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/drafts/new',
  validateSearch: parseNewDraftSearch,
  beforeLoad: ({ search }) => {
    throw redirect({
      to: '/drafts/onboarding',
      search: { ...search, templates: 'none' },
      replace: true,
    });
  },
});
