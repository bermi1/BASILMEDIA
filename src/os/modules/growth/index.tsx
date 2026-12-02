// Clients & leads module (routes only; menus are in src/os/nav.tsx): CRM/pipeline, proposals, retainers and the
// client inbox are run by the GM & Finance portal; the Boss opens Clients & leads. Pages that are no longer in any
// menu (contracts, tenders, showcases, deal rooms, briefing, scoreboard) keep their routes because other pages link to them.
import { Navigate } from 'react-router-dom';
import { PageTitle } from '@/os/OsLayout';
import type { OsModule } from '../types';
import { ClientsAndLeads, DecisionLog, MondayBriefing, Scoreboard } from './boss';
import { Organisations, PipelinePage } from './crm';
import { ContractsPage, EventsPage, ProposalDoc, TendersPage } from './docs';
import { ProposalLog } from './proposal-log';
import { DealRoomAdmin, DealsPage, ReferenceLibrary, ShowcaseBuilder, ShowcasesPage } from './share';
import { ConcernsBoard, RequestBoardPage, RetainerDetail, RetainersPage } from './retainers';
import { GrowthInbox } from './phone';

const InboxPage = () => (<div><PageTitle tag="CLIENTS · INBOX" title="Client inbox" sub="Client concerns, client requests and website bookings to follow up." /><GrowthInbox /></div>);

export const growthModule: OsModule = {
  key: 'growth',
  routes: [
    // The old cockpit is now the Boss's home page (/os).
    { path: 'boss', element: <Navigate to="/os" replace /> },
    { path: 'boss/clients', element: <ClientsAndLeads /> },
    { path: 'boss/briefing', element: <MondayBriefing /> },
    { path: 'boss/scoreboard', element: <Scoreboard /> },
    { path: 'boss/decisions', element: <DecisionLog /> },
    { path: 'growth', element: <PipelinePage /> },
    { path: 'growth/inbox', element: <InboxPage /> },
    { path: 'growth/organisations', element: <Organisations /> },
    { path: 'growth/proposals', element: <div className="mx-auto max-w-2xl"><PageTitle tag="CLIENTS · PROPOSALS" title="Proposals sent" sub="Record each proposal you send and keep its status up to date." /><ProposalLog /></div> },
    { path: 'growth/proposals/:id', element: <ProposalDoc /> },
    { path: 'growth/contracts', element: <ContractsPage /> },
    { path: 'growth/tenders', element: <TendersPage /> },
    { path: 'growth/events', element: <EventsPage /> },
    { path: 'retainers', element: <RetainersPage /> },
    { path: 'retainers/requests', element: <RequestBoardPage /> },
    { path: 'retainers/concerns', element: <ConcernsBoard /> },
    { path: 'retainers/:id', element: <RetainerDetail /> },
    { path: 'share', element: <ReferenceLibrary /> },
    { path: 'share/showcases', element: <ShowcasesPage /> },
    { path: 'share/showcases/:id', element: <ShowcaseBuilder /> },
    { path: 'share/deals', element: <DealsPage /> },
    { path: 'share/deals/:id', element: <DealRoomAdmin /> },
  ],
};
