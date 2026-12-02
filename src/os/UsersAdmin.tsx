import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { ROLE_LABEL } from '@/lib/auth';
import type { AppRole } from '@/lib/types';
import { PORTALS, RETIRED_ROLES } from '@/lib/roles';
import { PageTitle } from './OsLayout';
import { useToast } from './cms/toast';
import { Avatar, Card, Pill } from './ui';

/** Roles the Super Admin can give: the four portals (Website = 'growth') and Super Admin. */
const ROLES: AppRole[] = ['super_admin', ...PORTALS];
interface U { id: string; email: string; full_name: string; phone: string; roles: AppRole[] }

export default function UsersAdmin() {
  const [users, setUsers] = useState<U[] | null>(null);
  const [busy, setBusy] = useState('');
  const toast = useToast();
  const load = () => supabase.rpc('admin_list_users').then(({ data, error }) => (error ? toast(error.message, 'error') : setUsers(data as U[])));
  useEffect(() => void load(), []);
  const toggle = async (u: U, r: AppRole) => {
    const grant = !u.roles.includes(r);
    setBusy(u.id + r);
    const { error } = await supabase.rpc('admin_set_role', { _email: u.email, _role: r, _grant: grant });
    setBusy('');
    if (error) return toast(error.message, 'error');
    toast(`${grant ? 'Granted' : 'Removed'} ${ROLE_LABEL[r]} for ${u.email}`);
    load();
  };
  return (
    <>
      <PageTitle tag="PLATFORM · SECURITY" title="Users & roles" sub="People sign up at /login; the Super Admin then gives them a portal: Boss, GM & Finance, Website or Client. Every change is written to the audit log." />
      {!users ? (
        <Loader2 className="animate-spin text-basil" />
      ) : (
        <div className="flex flex-col gap-3">
          {users.map((u) => (
            <Card key={u.id}>
              <div className="mb-3 flex items-center gap-3">
                <Avatar name={u.full_name || u.email} />
                <div className="min-w-0 flex-1"><b className="block truncate">{u.full_name || '—'}</b><span className="text-sm text-basil-muted">{u.email}</span></div>
                {!u.roles.some((r) => ROLES.includes(r)) && <Pill tone="amber">Waiting for a portal</Pill>}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {/* Retired roles are only listed for a person who still has one, so it can be removed. */}
                {[...ROLES, ...RETIRED_ROLES.filter((r) => u.roles.includes(r))].map((r) => {
                  const on = u.roles.includes(r);
                  return (
                    <button key={r} type="button" aria-pressed={on} disabled={!!busy} onClick={() => toggle(u, r)} className={`flex min-h-[36px] items-center gap-1 rounded-full px-3 text-sm font-semibold ${on ? 'border-0 bg-basil text-white' : 'border border-basil-edge bg-white text-basil-deep'}`}>
                      {busy === u.id + r && <Loader2 size={14} className="animate-spin" />}{ROLE_LABEL[r]}
                    </button>
                  );
                })}
              </div>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
