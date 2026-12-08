import { createRoute } from '@tanstack/react-router';
import { parseNewDraftSearch } from '@/features/drafting/search';
import { TemplatesPage } from '@/features/drafting/pages/TemplatesPage';
import { rootRoute } from './__root';

export const draftTemplatesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/drafts/templates',
  validateSearch: parseNewDraftSearch,
  component: function DraftTemplatesRoute() {
    const { folderId, templates, source } = draftTemplatesRoute.useSearch();
    return (
      <TemplatesPage
        folderId={folderId ?? null}
        hasTemplates={templates !== 'none'}
        initialSource={source}
      />
    );
  },
});
