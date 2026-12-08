import { createRoute } from '@tanstack/react-router';
import { SharedDocumentPage } from '@/features/drafting/pages/SharedDocumentPage';
import { rootRoute } from './__root';

// Recipients open invite links outside the shell: external emails have no Achilles session.
export const sharedRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/shared/$token',
  component: function SharedRoute() {
    const { token } = sharedRoute.useParams();
    return <SharedDocumentPage token={token} />;
  },
});
