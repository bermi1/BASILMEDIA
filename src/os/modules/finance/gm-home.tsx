// GM & Finance desktop home (/os): what is waiting for the GM today, the money at a glance, projects and budgets.
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowRight, Banknote, ClipboardCheck, Inbox, Stamp } from 'lucide-react';
import { useTable } from '@/os/lib/store';
import { useRows } from '@/hooks/useData';
import { Card, Stat, tsh, tshShort } from '@/os/ui';
import { ProjectsGlance } from '@/os/modules/projects/phone';
import { fmtDate, useFinance } from './lib';
import { useNames, waitingHours } from './components';
import { BudgetsGlance } from './phone';

function Queue({ to, label, count, sub, icon, tone }: { to: string; label: string; count: number; sub: string; icon: ReactNode; tone: string }) {
  return (
    <Link to={to} className="group flex min-w-0 items-center gap-3 rounded-2xl border border-basil-line bg-white p-4 text-basil-ink no-underline transition hover:-translate-y-0.5 hover:border-basil-soft hover:shadow-card">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white" style={{ background: count ? tone : '#94A3B8' }}>{icon}</span>
      <span className="min-w-0 flex-1"><b className="block font-display text-2xl leading-none">{count}</b><span className="block truncate text-sm font-bold">{label}</span><span className="block truncate text-xs text-basil-muted">{sub}</span></span>
      <ArrowRight size={16} className="shrink-0 text-basil-muted transition group-hover:translate-x-0.5" />
    </Link>
  );
}

export function GmToday() {
  const fin = useFinance();
  const name = useNames();
  const { rows: requests } = useTable<{ id: string; status: string }>('client_requests');
  const { rows: concerns } = useTable<{ id: string; status: string }>('client_concerns');
  const { rows: bookings } = useRows('bookings');
  const payrollToReview = fin.runs.filter((r) => r.status === 'prepared');
  const toReview = fin.waitingGm.length + payrollToReview.length;
  const clientInbox = requests.filter((r) => r.status === 'New').length + concerns.filter((c) => c.status !== 'Resolved').length + bookings.filter((b) => b.status === 'new').length;
  const escalated = [...fin.waitingGm, ...fin.waitingBoss].filter((r) => waitingHours(r) > 24);
  const overBudget = fin.projects.filter((p) => { const m = fin.projectMoney(p); return m.allocated > 0 && m.spent + m.committed > m.allocated; });
  const net = fin.incomeMonth - fin.expenseMonth;
  return (
    <div className="flex flex-col gap-5">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Queue to="/os/approvals" label="To review" count={toReview} sub={`${tshShort(fin.waitingGm.reduce((s, r) => s + Number(r.amount), 0))} in requests${payrollToReview.length ? ' · payroll' : ''}`} icon={<Stamp size={20} />} tone="#0F6EC2" />
        <Queue to="/os/finance/pay" label="Ready to pay" count={fin.readyToPay.length} sub={`${tshShort(fin.readyToPay.reduce((s, r) => s + Number(r.approved_amount ?? r.amount), 0))} approved by the Boss`} icon={<Banknote size={20} />} tone="#059669" />
        <Queue to="/os/finance/reconcile" label="To reconcile" count={fin.toReconcile.length} sub="Receipts to check" icon={<ClipboardCheck size={20} />} tone="#D97706" />
        <Queue to="/os/growth/inbox" label="Client inbox" count={clientInbox} sub="Requests, concerns, website bookings" icon={<Inbox size={20} />} tone="#E8573F" />
      </div>
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Stat label="Cash now" value={tshShort(fin.cash + fin.bank)} sub={`Runway ${fin.runwayMonths.toFixed(1)} months`} />
        <Stat label="This month" value={tshShort(fin.incomeMonth)} tone="green" sub={`${tshShort(fin.expenseMonth)} out · ${net < 0 ? '−' : '+'}${tshShort(Math.abs(net))} net`} />
        <Stat label="Owed to us" value={tshShort(fin.outstanding)} sub={fin.overdue ? `${tshShort(fin.overdue)} overdue · ${fin.overdueRows.length} invoices` : 'Nothing overdue'} tone={fin.overdue ? 'red' : undefined} />
        <Stat label="Payroll" value={fin.nextRun ? tshShort(fin.nextRun.net) : '—'} sub={fin.nextRun ? `${fmtDate(fin.nextRun.pay_day)} · ${fin.nextRun.status}` : 'No run open'} />
      </div>
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_420px]">
        <Card title="Projects" action={<Link to="/os/projects" className="inline-flex min-h-[40px] items-center gap-1 text-sm font-bold">All projects <ArrowRight size={14} /></Link>}>
          <ProjectsGlance limit={6} />
        </Card>
        <div className="flex flex-col gap-5">
          <Card title="Needs you now">
            <ul className="m-0 flex list-none flex-col gap-2 p-0 text-sm">
              {escalated.map((r) => <li key={r.id} className="flex gap-2"><AlertTriangle size={16} className="shrink-0 text-red-600" /><span><b>{r.number}</b> waiting {Math.round(waitingHours(r))}h at {r.status === 'gm_review' ? 'your review' : 'Boss approval'} · {name(r.requester_id).split(' ')[0]} · {tsh(r.amount)}</span></li>)}
              {overBudget.map((p) => <li key={p.id} className="flex gap-2"><AlertTriangle size={16} className="shrink-0 text-amber-600" /><span><b>{p.name}</b> is over budget</span></li>)}
              {fin.overdueRows.slice(0, 4).map((r) => <li key={r.inv.id} className="flex gap-2"><AlertTriangle size={16} className="shrink-0 text-red-600" /><span><b>{r.inv.number}</b> · {fin.client(r.inv.client_id)?.name} · {tsh(r.balance)} · {r.daysOverdue} days late</span></li>)}
              {!escalated.length && !overBudget.length && !fin.overdueRows.length && <li className="text-basil-muted">Nothing urgent.</li>}
            </ul>
          </Card>
          <Card title="Project budgets" action={<Link to="/os/finance/budgets" className="inline-flex min-h-[40px] items-center gap-1 text-sm font-bold">Budgets <ArrowRight size={14} /></Link>}>
            <BudgetsGlance limit={4} />
          </Card>
        </div>
      </div>
    </div>
  );
}
