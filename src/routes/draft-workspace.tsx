import { createRoute } from '@tanstack/react-router';
import { parseDraftSearch } from '@/features/drafting/search';
import { DraftPage } from '@/features/drafting/pages/DraftPage';
import { rootRoute } from './__root';

export const draftWorkspaceRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/drafts/$draftId',
  validateSearch: parseDraftSearch,
  component: function DraftWorkspaceRoute() {
    const { draftId } = draftWorkspaceRoute.useParams();
    const { step, from, focus, view, module } = draftWorkspaceRoute.useSearch();
    return (
      <DraftPage
        draftId={draftId}
        step={step}
        from={from}
        focus={focus}
        view={view}
        module={module}
      />
    );
  },
});
