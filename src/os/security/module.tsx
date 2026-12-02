// Security page for everyone at /os/security.
import { lazy, Suspense } from 'react';
import type { OsModule } from '@/os/modules/types';

const SecurityPage = lazy(() => import('./SecurityPage'));

export const securityModule: OsModule = {
  key: 'security',
  routes: [{ path: 'security', element: <Suspense fallback={null}><SecurityPage /></Suspense> }],
};
