// Leadership & growth module: CRM/pipeline, Share Studio and the retainer client programme, the GM/CFO's
// briefing/scoreboard/decision log, and the Boss's short menu (bossModule).
import { Navigate } from 'react-router-dom';
import { BarChart3, BookOpen, Briefcase, Building2, CalendarDays, FileSignature, FileText, Gavel, Handshake, Inbox, Kanban, LifeBuoy, ListChecks, Repeat, Sparkles, Stamp, Target, Users, Wallet } from 'lucide-react';
import { countRows } from '@/os/lib/store';
import { PageTitle } from '@/os/OsLayout';
import type { AppRole } from '@/lib/types';
import type { OsModule } from '../types';
import { ClientsAndLeads, DecisionLog, MondayBriefing, Scoreboard, bossDecisionCount } from './boss';
import { Organisations, PipelinePage } from './crm';
import { ContractsPage, EventsPage, ProposalDoc, TendersPage } from './docs';
import { ProposalLog } from './proposal-log';
import { DealRoomAdmin, DealsPage, ReferenceLibrary, ShowcaseBuilder, ShowcasesPage } from './share';
import { ConcernsBoard, RequestBoardPage, RetainerDetail, RetainersPage } from './retainers';
import { GrowthInbox } from './phone';

// The Boss has his own short menu (bossModule below), so these leadership/growth pages are not in it.
const LEADERS: AppRole[] = ['gm_cfo'];
const GROWTH: AppRole[] = ['growth', 'account_manager'];
const InboxPage = () => (<div><PageTitle tag="GROWTH · INBOX" title="Inbox" sub="Website bookings to convert into leads, and retainer client requests." /><GrowthInbox /></div>);

export const growthModule: OsModule = {
  key: 'growth',
  section: 'LEADERSHIP & GROWTH',
  nav: [
    { to: '/os/boss/briefing', label: 'Monday briefing', icon: BookOpen, roles: LEADERS },
    { to: '/os/boss/scoreboard', label: 'Scoreboard', icon: Target, roles: LEADERS },
    { to: '/os/boss/decisions', label: 'Decision log', icon: Gavel, roles: LEADERS },
    { to: '/os/growth', label: 'Pipeline', icon: Kanban, roles: GROWTH },
    { to: '/os/growth/inbox', label: 'Inbox', icon: Inbox, roles: GROWTH, badge: () => countRows('client_requests', { eq: { status: 'New' } }) },
    { to: '/os/growth/organisations', label: 'Organisations', icon: Building2, roles: GROWTH },
    { to: '/os/growth/proposals', label: 'Proposals', icon: FileText, roles: GROWTH },
    { to: '/os/growth/contracts', label: 'Contracts & MoU', icon: FileSignature, roles: GROWTH },
    { to: '/os/growth/tenders', label: 'Tenders', icon: ListChecks, roles: GROWTH },
    { to: '/os/growth/events', label: 'Events', icon: CalendarDays, roles: GROWTH },
    { to: '/os/retainers', label: 'Retainers', icon: Repeat, roles: GROWTH },
    { to: '/os/retainers/requests', label: 'Client requests', icon: BarChart3, roles: GROWTH },
    { to: '/os/retainers/concerns', label: 'Client concerns', icon: LifeBuoy, roles: GROWTH, badge: () => countRows('client_concerns', { neq: { status: 'Resolved' } }) },
    { to: '/os/share', label: 'Reference library', icon: Sparkles, roles: GROWTH },
    { to: '/os/share/showcases', label: 'Showcases', icon: Sparkles, roles: GROWTH },
    { to: '/os/share/deals', label: 'Deal rooms', icon: Handshake, roles: GROWTH },
  ],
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
    { path: 'growth/proposals', element: <div className="mx-auto max-w-2xl"><PageTitle tag="GROWTH · PROPOSALS" title="Proposals sent" sub="Record each proposal you send and keep its status up to date." /><ProposalLog /></div> },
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

/**
 * The Boss's whole menu: the few things a studio CEO uses day to day. Home (/os) is the Today page.
 * Each item opens an existing page; the routes belong to the finance, projects, growth and calendar modules.
 */
export const bossModule: OsModule = {
  key: 'boss',
  section: 'BOSS',
  nav: [
    { to: '/os/approvals', label: 'Approvals', icon: Stamp, roles: ['boss'], badge: bossDecisionCount },
    { to: '/os/finance', label: 'Money', icon: Wallet, roles: ['boss'] },
    { to: '/os/projects', label: 'Projects', icon: Briefcase, roles: ['boss'] },
    { to: '/os/boss/clients', label: 'Clients & leads', icon: Users, roles: ['boss'] },
    { to: '/os/calendar', label: 'Calendar', icon: CalendarDays, roles: ['boss'] },
  ],
  routes: [],
};
