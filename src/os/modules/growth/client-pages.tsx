// Client portal on the desktop (/os/client/*): the same screens as the client's phone app, in a readable column.
import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageTitle } from '@/os/OsLayout';
import type { OsModule } from '../types';
import { ClientBilling, ClientCalendar, ClientHome, ClientRequests, ClientWork, RaiseConcern, TeamContacts } from './client';

const page = (title: string, sub: string, el: ReactNode, wide = false) => (
  <div className={`mx-auto ${wide ? 'max-w-5xl' : 'max-w-2xl'}`}><PageTitle tag="CLIENT" title={title} sub={sub} />{el}</div>
);

/** The client's home (/os): what is coming up and what needs them. */
export function ClientHomeDesktop() {
  const go = useNavigate();
  return <div className="max-w-2xl"><ClientHome onGo={(t) => go(`/os/client/${t}`)} /></div>;
}

export const clientModule: OsModule = {
  key: 'client',
  routes: [
    { path: 'client/schedule', element: page('Schedule', 'Shoots, podcasts, deliveries and reviews in your retainer.', <ClientCalendar />, true) },
    { path: 'client/requests', element: page('Requests', 'Ask for a shoot or content and follow it until it is scheduled.', <ClientRequests />) },
    { path: 'client/work', element: page('Galleries & deliveries', 'Your photo galleries and finished work.', <ClientWork />) },
    { path: 'client/billing', element: page('Invoices', 'Your retainer, invoices and what is still due.', <ClientBilling />) },
    { path: 'client/concern', element: page('Raise a concern', 'Tell us if something is not right — we answer within one working day.', <RaiseConcern />) },
    { path: 'client/team', element: page('Your team', 'The people working on your account.', <TeamContacts />) },
  ],
};
