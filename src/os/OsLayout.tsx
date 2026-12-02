import { useEffect, useState } from 'react';
import { onChange } from './lib/store';
import { Link, NavLink, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  BookOpen, CalendarRange, Globe2, Handshake, Images, Inbox, LayoutDashboard, LogOut, Menu,
  MessageSquareQuote, Newspaper, Settings2, Users, Video, BriefcaseBusiness, X, ExternalLink, Loader2,
} from 'lucide-react';
import { useAuth, ROLE_LABEL } from '@/lib/auth';
import { useActing } from './lib/session';
import { Smartphone, ShieldCheck } from 'lucide-react';
import { PortalMenu } from './PortalSwitcher';
import type { AppRole } from '@/lib/types';
import { isPortal } from '@/lib/roles';
import { usePortalNav } from './nav';

// Website CMS menu: only sections that drive something live on the public website, plus the two inboxes.
const CMS_NAV: { group?: string; items: { to: string; label: string; Icon: typeof LayoutDashboard; end?: boolean }[] }[] = [
  { items: [
    { to: '/os/website', label: 'Overview', Icon: LayoutDashboard, end: true },
    { to: '/os/website/settings', label: 'Site settings', Icon: Settings2 },
  ] },
  { group: 'PAGES', items: [
    { to: '/os/website/services', label: 'Services', Icon: BriefcaseBusiness },
    { to: '/os/website/projects', label: 'Projects', Icon: Video },
    { to: '/os/website/partners', label: 'Partners', Icon: Handshake },
    { to: '/os/website/testimonials', label: 'Testimonials', Icon: MessageSquareQuote },
    { to: '/os/website/galleries', label: 'Galleries', Icon: Images },
  ] },
  { group: 'NEWS PAGE', items: [
    { to: '/os/website/news', label: 'Basil Media stories', Icon: Newspaper },
    { to: '/os/website/opportunities', label: 'Opportunities', Icon: BookOpen },
    { to: '/os/website/events', label: 'Events', Icon: CalendarRange },
  ] },
  { group: 'INBOX', items: [
    { to: '/os/website/bookings', label: 'Bookings', Icon: Inbox },
    { to: '/os/website/subscribers', label: 'Subscribers', Icon: Users },
  ] },
];

export function OsLayout() {
  const { user, loading, signOut, canEditWebsite } = useAuth();
  const { role, roles, setRole } = useActing();
  const [open, setOpen] = useState(false);
  const loc = useLocation();
  const go = useNavigate();
  const portalNav = usePortalNav(role);
  if (loading) return <div className="flex min-h-screen items-center justify-center"><Loader2 className="animate-spin text-basil" size={36} /></div>;
  if (!user) return <Navigate to={`/login?next=${encodeURIComponent(loc.pathname)}`} replace />;
  if (!roles.length) return <NoPortal onSignOut={signOut} />;
  // The Website portal ('growth') always shows the CMS menu; the GM opens the CMS from the portal switcher.
  const inCms = canEditWebsite && (role === 'growth' || loc.pathname.startsWith('/os/website'));
  const pick = (r: AppRole) => (setRole(r), setOpen(false), go(r === 'growth' ? '/os/website' : '/os'));

  const nav = (
    <nav aria-label="OS" className="flex flex-col gap-0.5">
      {!inCms && <NavLink to="/os" end className={itemCls} onClick={() => setOpen(false)}><LayoutDashboard size={18} />Home</NavLink>}
      {inCms ? (
        <>
          {CMS_NAV.map(({ group, items }) => (
            <div key={group ?? 'cms'}>
              <div className={`mb-1 px-3 font-mono text-[10px] tracking-[0.18em] text-basil-haze/70 ${group ? 'mt-5' : 'mt-1'}`}>{group ? `WEBSITE · ${group}` : 'WEBSITE'}</div>
              {items.map(({ to, label, Icon, end }) => <NavLink key={to} to={to} end={end} className={itemCls} onClick={() => setOpen(false)}><Icon size={18} />{label}</NavLink>)}
            </div>
          ))}
        </>
      ) : (
        portalNav.map((m) => (
          <div key={m.key}>
            <div className="mb-1 mt-5 px-3 font-mono text-[10px] tracking-[0.18em] text-basil-haze/70">{m.section}</div>
            {m.nav.map(({ to, label, icon: Icon, badge }) => (
              <NavLink key={to} to={to} end={to.split('/').length <= 3} className={itemCls} onClick={() => setOpen(false)}><Icon size={18} /><span className="flex-1">{label}</span>{badge && <NavBadge get={badge} />}</NavLink>
            ))}
          </div>
        ))
      )}
      <div className="mb-1 mt-5 px-3 font-mono text-[10px] tracking-[0.18em] text-basil-haze/70">PLATFORM</div>
      <a href="/app" className={itemCls({ isActive: false })}><Smartphone size={18} />Phone app</a>
      {inCms && <NavLink to="/os/security" className={itemCls} onClick={() => setOpen(false)}><ShieldCheck size={18} />Security</NavLink>}
      {user.roles.includes('super_admin') && <NavLink to="/os/admin/users" className={itemCls} onClick={() => setOpen(false)}><ShieldCheck size={18} />Users &amp; roles</NavLink>}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-[#F3F7FC] text-basil-ink">
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-[264px] flex-col bg-basil-deep p-4 text-white transition-transform lg:static lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="mb-6 flex items-center justify-between">
          <Link to="/os" className="flex items-center gap-2.5 no-underline"><img src="/logo-reverse.svg" alt="" className="h-11 w-11" /><span className="font-display text-lg font-extrabold text-white">Basil <span className="text-basil-sky">OS</span></span></Link>
          <button type="button" aria-label="Close menu" onClick={() => setOpen(false)} className="flex h-10 w-10 items-center justify-center rounded-xl border-0 bg-white/10 text-white lg:hidden"><X size={18} /></button>
        </div>
        <div className="mb-3"><PortalMenu onRole={pick} website={canEditWebsite ? { active: inCms, onPick: () => (setOpen(false), go('/os/website')) } : undefined} /></div>
        <div className="min-h-0 flex-1 overflow-y-auto">{nav}</div>
        <div className="mt-4 rounded-2xl bg-white/[0.07] p-3">
          <div className="truncate text-sm font-bold">{user.name || user.email}</div>
          <div className="truncate text-xs text-basil-haze">{user.roles.filter((r) => r === 'super_admin' || isPortal(r)).map((r) => ROLE_LABEL[r]).join(' · ') || 'No role yet'}</div>
          <button type="button" onClick={signOut} className="mt-2 flex items-center gap-2 border-0 bg-transparent p-0 text-sm font-bold text-basil-sky"><LogOut size={16} />Sign out</button>
        </div>
      </aside>
      {open && <button type="button" aria-label="Close menu" onClick={() => setOpen(false)} className="fixed inset-0 z-30 border-0 bg-basil-night/50 lg:hidden" />}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-basil-line bg-white/90 px-4 backdrop-blur-xl sm:px-6">
          <button type="button" aria-label="Open menu" onClick={() => setOpen(true)} className="flex h-10 w-10 items-center justify-center rounded-xl border border-basil-edge bg-white text-basil-deep lg:hidden"><Menu size={20} /></button>
          <div className="min-w-0 flex-1 truncate font-display font-extrabold">Basil Media OS</div>
          <a href="/" target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-sm font-bold no-underline"><Globe2 size={16} />View site <ExternalLink size={14} /></a>
        </header>
        <main className="min-w-0 flex-1 p-4 sm:p-6"><Outlet /></main>
      </div>
    </div>
  );
}

const itemCls = ({ isActive }: { isActive: boolean }) =>
  `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm no-underline transition ${isActive ? 'bg-white/[0.12] font-bold text-white' : 'text-basil-haze hover:bg-white/[0.06] hover:text-white'}`;

/** Live count next to a menu item; refreshed whenever data changes. */
export function NavBadge({ get, className = 'rounded-full bg-basil px-2 text-xs font-bold text-white' }: { get: () => Promise<number>; className?: string }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    let alive = true;
    const load = () => void get().then((x) => alive && setN(x)).catch(() => {});
    load();
    const off = onChange(load);
    return () => ((alive = false), off());
  }, [get]);
  return n > 0 ? <span className={className}>{n}</span> : null;
}

export function RequireCms({ children }: { children: React.ReactNode }) {
  const { canEditWebsite } = useAuth();
  if (!canEditWebsite) return <div className="card p-8"><h1 className="m-0 text-2xl font-extrabold">No access</h1><p className="text-basil-muted">The Website portal is for the Super Admin, the GM and Website editors.</p></div>;
  return <>{children}</>;
}

export function PageTitle({ tag, title, sub, children }: { tag: string; title: string; sub?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <span className="rounded-full bg-gold/15 px-2.5 py-1 font-mono text-[10px] font-bold tracking-[0.16em] text-[#8a6d1f]">{tag}</span>
        <h1 className="m-0 mt-2 text-[28px] font-extrabold">{title}</h1>
        {sub && <p className="m-0 mt-1 text-basil-muted">{sub}</p>}
      </div>
      {children}
    </div>
  );
}

/** Signed in, but none of the four portals (e.g. an account that only had a retired role such as Staff or Driver). */
function NoPortal({ onSignOut }: { onSignOut: () => void }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F3F7FC] p-4">
      <div className="card max-w-md p-8 text-center">
        <h1 className="m-0 text-2xl font-extrabold">No portal yet</h1>
        <p className="text-basil-muted">Your account has no portal. Ask the GM or the Super Admin to give you access.</p>
        <button type="button" onClick={onSignOut} className="btn-outline">Sign out</button>
      </div>
    </div>
  );
}
