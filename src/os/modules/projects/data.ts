// Data hooks and workflow actions for the projects module; rules live in the SQL functions of 0005_projects.sql.
import { insertRow, nowIso, rpc, updateRow, useTable } from '@/os/lib/store';
import {
  addDays, checkMove, PROJECT_STAGES, TEMPLATES,
  type Client, type Crew, type Deliverable, type FootageCopy, type GateCtx, type LeaveRequest, type MediaCard, type Project, type Shoot,
  type ShootCrew, type Task, type TaskComment,
} from './lib';

export const useProjects = () => useTable<Project>('projects', { order: 'end_date' });
export const useClients = () => useTable<Client>('clients', { order: 'name' });
export const useTasks = () => useTable<Task>('tasks', { order: 'due_date' });
export const useCrew = () => useTable<Crew>('project_crew');
export const useShoots = () => useTable<Shoot>('shoots', { order: 'shoot_date' });
export const useShootCrew = () => useTable<ShootCrew>('shoot_crew');
export const useDeliverables = () => useTable<Deliverable>('deliverables', { order: 'due_date' });
export const useCards = () => useTable<MediaCard>('media_cards', { order: 'created_at' });
export const useCopies = () => useTable<FootageCopy>('footage_copies', { order: 'created_at' });
export const useComments = (taskId: string) => useTable<TaskComment>('task_comments', { eq: { task_id: taskId }, order: 'created_at' });
export const useLeave = () => useTable<LeaveRequest>('leave_requests', { order: 'start_date', ascending: false });

/** Everything the stage gates need. */
export function useGateCtx(): GateCtx {
  const { rows: tasks } = useTasks();
  const { rows: shoots } = useShoots();
  const { rows: deliverables } = useDeliverables();
  const { rows: cards } = useCards();
  const { rows: copies } = useCopies();
  return { tasks, shoots, deliverables, cards, copies };
}

/** Projects the acting person may see: leaders see all, others only those they lead or crew on. */
export function visibleProjects(projects: Project[], crew: Crew[], userId: string, seeAll: boolean, scope: string[] | null = null) {
  // A project-only portal grant limits even a "see all" portal (e.g. Project Lead for one project).
  if (scope) return projects.filter((p) => scope.includes(p.id) || p.lead_id === userId);
  if (seeAll) return projects;
  const mine = new Set(crew.filter((c) => c.user_id === userId).map((c) => c.project_id));
  return projects.filter((p) => p.lead_id === userId || mine.has(p.id));
}

// ---------- projects ----------
export async function createProjectFromTemplate(input: {
  templateKey: string; name: string; client_id: string; lead_id: string; start_date: string; end_date: string;
  budget: number; contract_value: number; priority: string; location: string; description: string;
}, _actor: string) {
  const tpl = TEMPLATES.find((t) => t.key === input.templateKey)!;
  return rpc<string>('create_project_from_template', {
    _template: tpl.key, _name: input.name, _client: input.client_id, _lead: input.lead_id, _start: input.start_date, _end: input.end_date,
    _budget: input.budget, _contract: input.contract_value, _priority: input.priority, _location: input.location, _description: input.description,
    _tasks: tpl.tasks.map(([title, due]) => ({ title, due: addDays(input.start_date, due) })), _deliverables: tpl.deliverables.map(([title, spec]) => ({ title, spec })),
  });
}

/** Move a project along the pipeline. Gates are re-checked in SQL (move_project_stage). */
export async function moveStage(p: Project, stage: string, ctx: GateCtx) {
  const back = PROJECT_STAGES.indexOf(stage) < PROJECT_STAGES.indexOf(p.stage);
  const why = back ? null : checkMove(p, stage, ctx);
  if (why) throw new Error(why);
  return rpc('move_project_stage', { _project: p.id, _stage: stage });
}

// ---------- tasks ----------
export async function saveTask(t: Partial<Task> & { project_id: string; title: string }, prev: Task | null, ctx: { actor: string; actorName: string; projectName: string }) {
  const row = { description: '', checklist: [], minutes_logged: 0, priority: 'Normal', status: 'To do', completed_at: null, ...t };
  let saved: Task;
  if (prev) saved = await updateRow<Task>('tasks', prev.id, row);
  else saved = await insertRow<Task>('tasks', { ...row, created_by: ctx.actor });
  // The tasks_notify SQL trigger tells a newly assigned person.
  return saved;
}
export const setTaskStatus = (t: Task, status: string) => updateRow('tasks', t.id, { status, completed_at: status === 'Done' ? nowIso() : null });
export const logTime = (t: Task, minutes: number) => updateRow('tasks', t.id, { minutes_logged: (t.minutes_logged ?? 0) + minutes });
export const toggleCheck = (t: Task, i: number) => updateRow('tasks', t.id, { checklist: t.checklist.map((c, j) => (j === i ? { ...c, done: !c.done } : c)) });
export const addComment = (task_id: string, author_id: string, body: string) => insertRow('task_comments', { task_id, author_id, body });

// ---------- shoots ----------
export async function confirmCallSheet(sc: ShootCrew) {
  return rpc('confirm_call_sheet', { _id: sc.id });
}
export async function addShootCrew(shoot: Shoot, user_id: string, role: string, _projectName: string) {
  await insertRow('shoot_crew', { shoot_id: shoot.id, user_id, role, call_time: shoot.call_time, confirmed_at: null });
  // shoot_crew_notify (SQL trigger) sends the call sheet notice.
}
export const wrapShoot = (s: Shoot) => updateRow('shoots', s.id, { status: 'Wrapped', wrapped_at: nowIso() });

/** People already booked (other shoots or approved leave) on a date. */
export function bookings(userId: string, date: string, shoots: Shoot[], crew: ShootCrew[], leave: LeaveRequest[], exceptShoot?: string) {
  const onShoots = crew.filter((c) => c.user_id === userId && c.shoot_id !== exceptShoot).map((c) => shoots.find((s) => s.id === c.shoot_id)).filter((s): s is Shoot => !!s && s.shoot_date === date);
  const onLeave = leave.filter((l) => l.user_id === userId && l.status !== 'Rejected' && l.start_date <= date && l.end_date >= date);
  return { onShoots, onLeave };
}

// ---------- post-production & footage ----------
export const setPostStatus = (d: Deliverable, post_status: string) => updateRow('deliverables', d.id, { post_status });
export const sendBackForRevision = (d: Deliverable) => updateRow('deliverables', d.id, { post_status: 'Fine cut', revision_round: (d.revision_round ?? 0) + 1 });
export const markDelivered = (d: Deliverable) => updateRow('deliverables', d.id, { delivered_at: nowIso() });
export const verifyCopy = (c: FootageCopy, by: string) => updateRow('footage_copies', c.id, { verified: true, verified_by: by });
