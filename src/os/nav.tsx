// The desktop menu of each portal. Four portals only: Boss, GM & Finance, Website (the CMS menu in OsLayout) and Client.
// Every item opens a route that a module registers (src/os/modules/*/index.tsx).
import type { LucideIcon } from 'lucide-react';
import {
  ArrowLeftRight, Banknote, Briefcase, Building2, CalendarDays, ClipboardCheck, FileSignature, FileText, Images, Inbox, KeyRound,
  LayoutDashboard, LifeBuoy, ListChecks, PiggyBank, Receipt, Repeat, Send, Settings2, ShieldCheck, Stamp, Users, Wallet,
} from 'lucide-react';
import type { AppRole } from '@/lib/types';
import { countRows } from './lib/store';
import { bossDecisionCount } from './modules/growth/boss';

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  /** Live count shown next to the item (asked from the database). */
  badge?: () => Promise<number>;
}
export interface NavSection { key: string; section: string; nav: NavItem[] }

const requests = (statuses: string[]) => () => countRows('money_requests', { in: { status: statuses } }).catch(() => 0);
const ACCOUNT: NavSection = { key: 'account', section: 'ACCOUNT', nav: [{ to: '/os/security', label: 'Security', icon: ShieldCheck }] };

export const PORTAL_NAV: Partial<Record<AppRole, NavSection[]>> = {
  // The Boss: the few things a studio CEO uses day to day. Home (/os) is the Today page.
  boss: [
    { key: 'boss', section: 'BOSS', nav: [
      { to: '/os/approvals', label: 'Approvals', icon: Stamp, badge: bossDecisionCount },
      { to: '/os/finance', label: 'Money', icon: Wallet },
      { to: '/os/projects', label: 'Projects', icon: Briefcase },
      { to: '/os/boss/clients', label: 'Clients & leads', icon: Users },
      { to: '/os/calendar', label: 'Calendar', icon: CalendarDays },
    ] },
    ACCOUNT,
  ],
  // GM & Finance: the GM also does what Finance, the Account Manager and Project Leads did.
  gm_cfo: [
    { key: 'money', section: 'MONEY', nav: [
      { to: '/os/finance', label: 'Money overview', icon: LayoutDashboard },
      { to: '/os/approvals', label: 'Approvals', icon: Stamp, badge: requests(['gm_review']) },
      { to: '/os/finance/pay', label: 'Pay queue', icon: Banknote, badge: requests(['approved']) },
      { to: '/os/finance/reconcile', label: 'Reconcile', icon: ClipboardCheck, badge: requests(['retired']) },
      { to: '/os/finance/invoices', label: 'Invoices & quotes', icon: FileText },
      { to: '/os/finance/money', label: 'Income & expenses', icon: ArrowLeftRight },
      { to: '/os/finance/payroll', label: 'Payroll', icon: Users },
    ] },
    { key: 'projects', section: 'PROJECTS', nav: [
      { to: '/os/projects', label: 'Projects', icon: Briefcase },
      { to: '/os/projects/tasks', label: 'Tasks', icon: ListChecks },
      { to: '/os/finance/budgets', label: 'Budgets', icon: PiggyBank },
      { to: '/os/calendar', label: 'Calendar', icon: CalendarDays },
    ] },
    { key: 'clients', section: 'CLIENTS', nav: [
      { to: '/os/boss/clients', label: 'Clients & leads', icon: Users },
      { to: '/os/growth/inbox', label: 'Client inbox', icon: Inbox, badge: () => countRows('client_requests', { eq: { status: 'New' } }).catch(() => 0) },
      { to: '/os/growth/organisations', label: 'Organisations', icon: Building2 },
      { to: '/os/growth/proposals', label: 'Proposals', icon: Send },
      { to: '/os/retainers', label: 'Retainers', icon: Repeat },
      { to: '/os/esign', label: 'E-signature', icon: FileSignature, badge: () => countRows('esign_documents', { in: { status: ['Sent', 'Viewed', 'Partly signed'] } }).catch(() => 0) },
    ] },
    { key: 'settings', section: 'SETTINGS', nav: [
      { to: '/os/finance/settings', label: 'Finance settings', icon: Settings2 },
      { to: '/os/admin/access', label: 'Team access', icon: KeyRound },
      { to: '/os/security', label: 'Security', icon: ShieldCheck },
    ] },
  ],
  // Client: their schedule, requests, galleries and invoices. Home (/os) is the client home.
  client: [
    { key: 'client', section: 'YOUR WORK', nav: [
      { to: '/os/client/schedule', label: 'Schedule', icon: CalendarDays },
      { to: '/os/client/requests', label: 'Requests', icon: Send },
      { to: '/os/client/work', label: 'Galleries & deliveries', icon: Images },
      { to: '/os/client/billing', label: 'Invoices', icon: Receipt },
      { to: '/os/client/concern', label: 'Raise a concern', icon: LifeBuoy },
      { to: '/os/client/team', label: 'Your team', icon: Users },
    ] },
    ACCOUNT,
  ],
};

/** Menu of one portal. The Website portal ('growth') uses the CMS menu instead (see OsLayout). */
export const usePortalNav = (role: AppRole): NavSection[] => PORTAL_NAV[role] ?? [];
