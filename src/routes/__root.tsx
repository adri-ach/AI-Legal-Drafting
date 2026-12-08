import { createRootRoute, Navigate, Outlet } from '@tanstack/react-router';
import { FlowPanel } from '@/prototype/FlowPanel';

export const rootRoute = createRootRoute({
  component: () => (
    <>
      <Outlet />
      <FlowPanel />
    </>
  ),
  // Links into document-repository (outside this prototype) fall back to Home.
  notFoundComponent: () => <Navigate to="/document-repository" replace />,
});
