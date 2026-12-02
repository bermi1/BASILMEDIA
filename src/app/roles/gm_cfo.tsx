// GM & Finance phone app: the GM reviews, pays and reconciles money requests, owns every money document
// (quotations, proformas, invoices) and runs projects and clients. Four tabs plus a short More.
import { useState } from 'react';
import { Briefcase, Home, Inbox, Stamp, Users, Wallet } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { Tabs } from '@/os/ui';
import { useFinance } from '@/os/modules/finance/lib';
import type { PhoneRoleApp } from '@/os/modules/types';
import { ApprovalsInbox, GmCockpit, PayQueue, ReconcileList } from '@/os/modules/finance/phone';
import { MoneyDocs } from '@/os/modules/finance/moneydocs';
import { PayrollPanel } from '@/os/modules/finance/pages';
import { ProjectsGlance } from '@/os/modules/projects/phone';
import { ClientsAndLeads } from '@/os/modules/growth/boss';
import { GrowthInbox, PhoneStack } from '@/os/modules/growth/phone';

function Cockpit() {
  const [, set] = useSearchParams();
  return <GmCockpit onGo={(t) => set((p) => (p.set('tab', t), p), { replace: true })} />;
}

/** Review, pay and reconcile: every step of a money request the GM handles, in one tab. */
function MoneyQueue() {
  const fin = useFinance();
  const [params] = useSearchParams();
  const [tab, setTab] = useState<'review' | 'pay' | 'reconcile'>(params.get('tab') === 'queue' ? 'pay' : 'review');
  return (
    <div className="flex flex-col gap-4">
      <Tabs value={tab} onChange={setTab} items={[
        { value: 'review', label: 'Review', count: fin.waitingGm.length + fin.runs.filter((r) => r.status === 'prepared').length },
        { value: 'pay', label: 'Pay', count: fin.readyToPay.length },
        { value: 'reconcile', label: 'Reconcile', count: fin.toReconcile.length },
      ]} />
      {tab === 'review' ? <ApprovalsInbox /> : tab === 'pay' ? <PayQueue /> : <ReconcileList />}
    </div>
  );
}

export const app: PhoneRoleApp = {
  title: 'GM & Finance',
  accent: '#0F6EC2',
  tabs: [
    { key: 'home', label: 'Home', icon: Home, element: <Cockpit /> },
    // Notifications link here as /app?tab=review (new request) and /app?tab=queue (ready to pay).
    { key: 'review', label: 'Approvals', icon: Stamp, element: <MoneyQueue />, aliases: ['queue'] },
    { key: 'money', label: 'Money', icon: Wallet, element: <MoneyDocs /> },
    { key: 'projects', label: 'Projects', icon: Briefcase, element: <ProjectsGlance /> },
  ],
  more: [
    { key: 'payroll', label: 'Payroll', icon: Users, element: <PayrollPanel />, sub: 'Prepare, review and pay' },
    { key: 'clients', label: 'Clients & leads', icon: Users, element: <PhoneStack><ClientsAndLeads /></PhoneStack>, sub: 'Website enquiries and the leads pipeline' },
    { key: 'inbox', label: 'Client inbox', icon: Inbox, element: <PhoneStack><GrowthInbox /></PhoneStack>, sub: 'Client requests and concerns' },
  ],
};
