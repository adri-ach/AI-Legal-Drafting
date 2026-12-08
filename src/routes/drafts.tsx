import { createRoute } from '@tanstack/react-router';
import { DraftsPage } from '@/features/drafting/pages/DraftsPage';
import { rootRoute } from './__root';

export const draftsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/drafts',
  component: DraftsPage,
});
