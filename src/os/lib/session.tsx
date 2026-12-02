// Who is acting, and in which portal. The signed-in person always acts as themselves;
// the portal (role) only decides which menu and screens they see. There are four portals — Boss, GM & Finance,
// Website ('growth') and Client — and the Super Admin may open every one of them.
import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { useAuth } from '@/lib/auth';
import type { AppRole } from '@/lib/types';
import { PORTALS, expandRoles, portalsOf, projectScope } from '@/lib/roles';

interface Acting {
  role: AppRole;
  userId: string;
  roles: AppRole[];
  setRole: (r: AppRole) => void;
  can: (...r: AppRole[]) => boolean;
  /** True if the signed-in user holds any of these portals (desktop menus). */
  canAny: (...r: AppRole[]) => boolean;
  /** Projects the current portal is limited to (a project-only grant), or null for the whole company. */
  scope: string[] | null;
}
const Ctx = createContext<Acting | null>(null);

/** Every portal (what the Super Admin can switch between). */
export const ALL_ROLES: AppRole[] = PORTALS;

export function ActingProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const real = user?.roles ?? [];
  const isSuper = real.includes('super_admin');
  const access = user?.access ?? [];
  // Older roles (finance, staff, driver…) are dropped: the GM & Finance portal now does their work.
  const mine = portalsOf(access.length ? access.map((a) => a.role) : expandRoles(real));
  const roles: AppRole[] = isSuper ? ALL_ROLES : mine;
  const rolesKey = roles.join(',');
  const [role, setRoleState] = useState<AppRole>(() => {
    const saved = (typeof localStorage !== 'undefined' && localStorage.getItem('basil-acting-role')) as AppRole | null;
    return saved && roles.includes(saved) ? saved : roles[0] ?? 'client';
  });
  const value = useMemo<Acting>(() => {
    const r = roles.includes(role) ? role : roles[0] ?? 'client';
    return {
      role: r,
      roles,
      userId: user?.id ?? '',
      setRole: (x) => {
        setRoleState(x);
        try {
          localStorage.setItem('basil-acting-role', x);
        } catch {
          /* ignore */
        }
      },
      can: (...rs) => isSuper || rs.includes(r),
      canAny: (...rs) => isSuper || rs.some((x) => roles.includes(x)),
      scope: isSuper ? null : projectScope(access, r),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role, rolesKey, isSuper, user?.id, access]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export function useActing() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useActing outside ActingProvider');
  return c;
}
