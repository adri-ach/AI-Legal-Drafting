import { createRoute } from '@tanstack/react-router';
import { SignPage } from '@/features/drafting/pages/SignPage';
import { rootRoute } from './__root';

export const draftSignRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/drafts/$draftId/sign',
  component: function DraftSignRoute() {
    const { draftId } = draftSignRoute.useParams();
    return <SignPage draftId={draftId} />;
  },
});
