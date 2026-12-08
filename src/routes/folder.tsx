import { createRoute } from '@tanstack/react-router';
import { parseSavedDraftSearch } from '@/features/drafting/search';
import { DocumentsPage } from '@/features/drafting/pages/DocumentsPage';
import { shellRoute } from './shell-layout';

export const folderRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/folders/$folderId',
  validateSearch: parseSavedDraftSearch,
  component: function FolderRoute() {
    const { folderId } = folderRoute.useParams();
    const { saved } = folderRoute.useSearch();
    return <DocumentsPage key={`${folderId}:${saved}`} folderId={folderId} savedDraftId={saved} />;
  },
});
