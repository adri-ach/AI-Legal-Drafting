import { createRoute } from '@tanstack/react-router';
import { parseNewDraftSearch } from '@/features/drafting/search';
import { SaveTemplatePage } from '@/features/drafting/pages/SaveTemplatePage';
import { rootRoute } from './__root';

export const draftTemplateNewRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/drafts/templates/new',
  validateSearch: parseNewDraftSearch,
  component: function DraftTemplateNewRoute() {
    const { folderId, templates, from } = draftTemplateNewRoute.useSearch();
    return (
      <SaveTemplatePage
        folderId={folderId ?? null}
        hasTemplates={templates !== 'none'}
        fromTemplateTab={from === 'template'}
      />
    );
  },
});
