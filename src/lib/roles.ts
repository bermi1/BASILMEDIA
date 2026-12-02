// Roles → portals. The back office has FOUR portals: Boss, GM & Finance, Website and Client (plus the Super Admin,
// who can open all of them). The database still knows the older roles (finance, account_manager, receptionist,
// project_lead, staff, storekeeper, driver) so existing rows keep working, but the app no longer offers them.
// Mirrors supabase/migrations/0011_portal_access.sql: holding gm_cfo implies finance, account_manager and receptionist
// in the database, so the GM & Finance portal may do everything those roles did.
import type { AppRole } from './types';

export const IMPLIED_ROLES: Partial<Record<AppRole, AppRole[]>> = {
  gm_cfo: ['finance', 'account_manager', 'receptionist'],
};

/** The four portals, in the order they appear in switchers. 'growth' is the Website portal. */
export const PORTALS: AppRole[] = ['boss', 'gm_cfo', 'growth', 'client'];
export const isPortal = (r: AppRole) => PORTALS.includes(r);

/** Roles kept in the database for old rows but no longer offered anywhere in the app. */
export const RETIRED_ROLES: AppRole[] = ['finance', 'account_manager', 'receptionist', 'project_lead', 'staff', 'storekeeper', 'driver'];

/** Roles that can be handed out as an extra portal by the GM (Users & roles covers super_admin/boss/gm_cfo/client). */
export const GRANTABLE: AppRole[] = ['growth'];

export interface PortalAccess {
  role: AppRole;
  /** null = whole company; otherwise the project this portal is limited to. */
  project_id: string | null;
  source: 'role' | 'grant' | 'lead' | 'trip';
}

/** Base roles plus the roles they imply (no filtering: used for permission checks). */
export function expandRoles(base: AppRole[]): AppRole[] {
  const out = new Set<AppRole>();
  for (const r of base) {
    out.add(r);
    for (const x of IMPLIED_ROLES[r] ?? []) out.add(x);
  }
  return [...out];
}

const order = (rs: AppRole[]) =>
  [...new Set(rs)].sort((a, b) => (PORTALS.indexOf(a) + 1 || 99) - (PORTALS.indexOf(b) + 1 || 99));

/** Portals the person can switch between: only the four portals, in order (retired roles are dropped). */
export const portalsOf = (rs: AppRole[]) => order(rs.filter(isPortal));

/**
 * Portal cards on the sign-in page (src/pages/Login.tsx). The Website portal has its own card there
 * ("Website CMS", shown to every CMS editor), so 'growth' is left out here to avoid listing it twice.
 */
export const sortPortals = (rs: AppRole[]) => portalsOf(rs).filter((r) => r !== 'growth');

/** Portal access from base roles (used when the my_portals() function is not available). */
export const accessFromRoles = (base: AppRole[]): PortalAccess[] =>
  expandRoles(base).filter((r) => r !== 'super_admin').map((role) => ({ role, project_id: null, source: 'role' as const }));

/** Project ids a portal is limited to, or null when the person has it company-wide. */
export function projectScope(access: PortalAccess[], role: AppRole): string[] | null {
  const rows = access.filter((a) => a.role === role);
  if (!rows.length || rows.some((a) => a.project_id === null)) return null;
  return rows.map((a) => a.project_id!).filter(Boolean);
}

export const PORTAL_BLURB: Partial<Record<AppRole, string>> = {
  boss: 'Approve money, see cash and risk at a glance',
  gm_cfo: 'Money, payroll, projects and clients — run the studio',
  growth: 'Website pages, news, bookings and subscribers',
  client: 'Your schedule, requests, galleries and invoices',
};
