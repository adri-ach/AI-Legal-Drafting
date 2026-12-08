import { createRoute } from '@tanstack/react-router';
import { PublishedDocumentPage } from '@/features/drafting/pages/PublishedDocumentPage';
import { rootRoute } from './__root';

export const draftPdfRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/drafts/$draftId/pdf',
  component: function DraftPdfRoute() {
    const { draftId } = draftPdfRoute.useParams();
    return <PublishedDocumentPage draftId={draftId} />;
  },
});
