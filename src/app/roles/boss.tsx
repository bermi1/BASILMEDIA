// Boss phone app: four tabs (Today, Approvals, Money, Projects) and one extra under More (Clients & leads).
// The shared calendar is the calendar button in the app bar.
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, FolderKanban, Home, Users, Wallet } from 'lucide-react';
import { ProjectsGlance } from '@/os/modules/projects/phone';
import { BossDecisions, BossMoney, BossTodayPhone, ClientsAndLeads } from '@/os/modules/growth/boss';
import { PhoneStack } from '@/os/modules/growth/phone';
import type { PhoneRoleApp } from '@/os/modules/types';

function BossHome() {
  const [, setParams] = useSearchParams();
  // "clients" lives under More: open that screen directly.
  const go = (t: string) => setParams((p) => (t === 'clients' ? (p.set('tab', 'more'), p.set('open', 'clients')) : p.set('tab', t), p), { replace: true });
  return <PhoneStack><BossTodayPhone go={go} /></PhoneStack>;
}

export const app: PhoneRoleApp = {
  title: 'Boss',
  accent: '#B8860B',
  tabs: [
    { key: 'home', label: 'Today', icon: Home, element: <BossHome /> },
    // Money requests, payroll and proposal discounts: every decision in one list.
    { key: 'approvals', label: 'Approvals', icon: CheckCircle2, element: <PhoneStack><BossDecisions title="Approvals" /></PhoneStack> },
    { key: 'money', label: 'Money', icon: Wallet, element: <BossMoney /> },
    { key: 'projects', label: 'Projects', icon: FolderKanban, element: <ProjectsGlance /> },
  ],
  more: [
    { key: 'clients', label: 'Clients & leads', icon: Users, element: <PhoneStack><ClientsAndLeads /></PhoneStack>, sub: 'New enquiries and the leads pipeline' },
  ],
};
