// E-Signature Studio (sidebar "DOCUMENTS"): send documents for signature by link, track, certify, verify.
import { FileSignature } from 'lucide-react';
import { countRows } from '@/os/lib/store';
import type { AppRole } from '@/lib/types';
import type { OsModule } from '../types';
import './seed';
import { EsignCertificate, EsignDetail, EsignEditor, EsignList } from './pages';

// Not in the Boss's short menu: the GM/CFO, Growth and Finance send documents for signature.
const ROLES: AppRole[] = ['gm_cfo', 'growth', 'account_manager', 'finance'];
const open = () => countRows('esign_documents', { in: { status: ['Sent', 'Viewed', 'Partly signed'] } }).catch(() => 0);

export const esignModule: OsModule = {
  key: 'esign',
  section: 'DOCUMENTS',
  nav: [{ to: '/os/esign', label: 'E-Signature Studio', icon: FileSignature, roles: ROLES, badge: open }],
  routes: [
    { path: 'esign', element: <EsignList /> },
    { path: 'esign/new', element: <EsignEditor /> },
    { path: 'esign/:id', element: <EsignDetail /> },
    { path: 'esign/:id/edit', element: <EsignEditor /> },
    { path: 'esign/:id/certificate', element: <EsignCertificate /> },
  ],
};
