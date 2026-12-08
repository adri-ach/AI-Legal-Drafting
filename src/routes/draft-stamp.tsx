import { createRoute } from '@tanstack/react-router';
import { StampPage } from '@/features/drafting/pages/StampPage';
import { rootRoute } from './__root';

export const draftStampRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/drafts/$draftId/stamp',
  component: function DraftStampRoute() {
    const { draftId } = draftStampRoute.useParams();
    return <StampPage draftId={draftId} />;
  },
});
