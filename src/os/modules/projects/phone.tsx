// Projects at a glance for the phone apps and home pages (Boss, GM & Finance).
import { useState, type ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';
import { useActing } from '@/os/lib/session';
import { usePeople } from '@/os/lib/store';
import { useToast } from '@/os/cms/toast';
import { Empty, Sheet, StageTracker, Stat } from '@/os/ui';
import { fmtDate, isOverdue, PROJECT_STAGES, projectHealth, type Project } from './lib';
import { moveStage, useCrew, useGateCtx, useProjects, visibleProjects } from './data';
import { HealthDot, ProjectLine, TaskList } from './components';

function H({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return <div className="mb-2 mt-5 flex items-center justify-between first:mt-0"><h2 className="m-0 text-[15px] font-extrabold">{children}</h2>{action}</div>;
}

// ---------- Projects glance (Boss, GM) ----------
export function ProjectsGlance({ mine = false, limit }: { mine?: boolean; limit?: number }) {
  const { userId } = useActing();
  const { rows: projects } = useProjects();
  const { rows: crew } = useCrew();
  const [open, setOpen] = useState<Project | null>(null);
  const list = (mine ? visibleProjects(projects, crew, userId, false).filter((p) => p.lead_id === userId) : projects).filter((p) => !['Archive', 'Invoice'].includes(p.stage));
  return (
    <div className="flex flex-col gap-2">
      {list.slice(0, limit).map((p) => <ProjectLine key={p.id} p={p} onOpen={() => setOpen(p)} />)}
      {limit !== undefined && list.length > limit && <p className="m-0 text-center text-xs text-basil-muted">+ {list.length - limit} more active project{list.length - limit === 1 ? '' : 's'}</p>}
      {!list.length && <Empty title="No active projects" sub="Projects appear here once a client confirms and work starts." />}
      <Sheet open={!!open} onClose={() => setOpen(null)} title={open?.name ?? ''}>{open && <PhoneProject id={open.id} />}</Sheet>
    </div>
  );
}

function PhoneProject({ id }: { id: string }) {
  const { rows: projects } = useProjects();
  const ctx = useGateCtx();
  const { can, userId } = useActing();
  const people = usePeople();
  const toast = useToast();
  const p = projects.find((x) => x.id === id);
  if (!p) return null;
  const h = projectHealth(p, ctx.tasks);
  const ix = PROJECT_STAGES.indexOf(p.stage);
  const tasks = ctx.tasks.filter((t) => t.project_id === p.id);
  const dels = ctx.deliverables.filter((d) => d.project_id === p.id);
  const manage = can('boss', 'gm_cfo') || p.lead_id === userId;
  return (
    <div className="flex flex-col gap-3">
      <div className="text-sm text-basil-muted">{p.service} · {p.location} · due {fmtDate(p.end_date)}</div>
      <StageTracker stages={PROJECT_STAGES} current={ix} />
      <div className={`rounded-2xl p-3 text-sm ${h.tone === 'red' ? 'bg-red-50 text-red-800' : h.tone === 'amber' ? 'bg-amber-50 text-amber-900' : 'bg-emerald-50 text-emerald-800'}`}><HealthDot tone={h.tone} label={`Health ${h.label}`} /><div className="mt-1">{h.reasons.join(' · ')}</div></div>
      <div className="grid grid-cols-3 gap-2">
        <Stat label="Open tasks" value={tasks.filter((t) => t.status !== 'Done').length} />
        <Stat label="Overdue" value={tasks.filter(isOverdue).length} tone={tasks.some(isOverdue) ? 'red' : 'green'} />
        <Stat label="Ready" value={`${dels.filter((d) => d.post_status === 'Ready for review').length}/${dels.length}`} />
      </div>
      {manage && ix < PROJECT_STAGES.length - 1 && <button type="button" className="btn-primary min-h-[48px] justify-center" onClick={() => moveStage(p, PROJECT_STAGES[ix + 1], ctx).then(() => toast(`Moved to ${PROJECT_STAGES[ix + 1]}`)).catch((e) => toast(e.message, 'error'))}>Move to {PROJECT_STAGES[ix + 1]}<ArrowRight size={16} /></button>}
      <H>Tasks</H>
      <TaskList tasks={tasks} people={people} projects={projects} showProject={false} defaults={{ project_id: p.id }} />
      <a href={`/os/projects/${p.id}`} className="btn-outline justify-center">Open full project page</a>
    </div>
  );
}
