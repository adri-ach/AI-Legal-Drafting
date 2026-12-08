import { createRoute, redirect } from '@tanstack/react-router';
import { parseSavedDraftSearch } from '@/features/drafting/search';
import { DocumentsPage } from '@/features/drafting/pages/DocumentsPage';
import { shellRoute } from './shell-layout';

// Prototype: Home is the document repository, the entry point. A just-saved draft (`?saved=`) still lands on
// My Documents, which shows its confirmation toast.
export const indexRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/',
  validateSearch: parseSavedDraftSearch,
  beforeLoad: ({ search }) => {
    if (!search.saved) throw redirect({ to: '/document-repository', replace: true });
  },
  component: function MyDocumentsRoute() {
    const { saved } = indexRoute.useSearch();
    return <DocumentsPage key={saved} folderId={null} savedDraftId={saved} />;
  },
});
