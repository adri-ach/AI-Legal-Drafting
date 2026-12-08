import { createRoute, Outlet } from '@tanstack/react-router';
import { rootRoute } from './__root';

// Prototype: document-repository's shell (header, sidebar, auth) is not part of this flow.
export const shellRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: 'shell',
  component: () => (
    <div className="min-h-screen bg-white">
      <Outlet />
    </div>
  ),
});
