// E-Signature Studio (/os/esign): send documents for signature by link, track, certify, verify (GM & Finance).
import type { OsModule } from '../types';
import './seed';
import { EsignCertificate, EsignDetail, EsignEditor, EsignList } from './pages';

export const esignModule: OsModule = {
  key: 'esign',
  routes: [
    { path: 'esign', element: <EsignList /> },
    { path: 'esign/new', element: <EsignEditor /> },
    { path: 'esign/:id', element: <EsignDetail /> },
    { path: 'esign/:id/edit', element: <EsignEditor /> },
    { path: 'esign/:id/certificate', element: <EsignCertificate /> },
  ],
};
