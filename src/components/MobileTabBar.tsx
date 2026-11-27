// Bottom tab bar for the public site on phones (hidden from tablet width up): flat, white, a hairline on top,
// quiet icons and small labels. The current tab is in the logo blue, with a short blue line above it.
import { NavLink, useLocation } from 'react-router-dom';
import { Clapperboard, Home, LayoutGrid, Newspaper, Phone } from 'lucide-react';
import { motion } from 'framer-motion';
import { useI18n } from '@/lib/i18n';

export function MobileTabBar() {
  const { t } = useI18n();
  const { pathname } = useLocation();
  const tabs = [
    { to: '/', label: 'Home', icon: Home, match: (p: string) => p === '/' },
    { to: '/services', label: t('services'), icon: LayoutGrid, match: (p: string) => p.startsWith('/services') },
    { to: '/our-work', label: t('ourWork').replace('Our ', ''), icon: Clapperboard, match: (p: string) => p.startsWith('/our-work') },
    { to: '/health-news', label: 'News', icon: Newspaper, match: (p: string) => p.startsWith('/health-news') || p === '/subscribe' },
    { to: '/contact', label: t('contact'), icon: Phone, match: (p: string) => p.startsWith('/contact') },
  ];
  return (
    <nav aria-label="Quick navigation" className="tab-bar fixed inset-x-0 bottom-0 z-40 border-t border-basil-line pb-[env(safe-area-inset-bottom)] md:hidden">
      <div className="grid grid-cols-5">
        {tabs.map(({ to, label, icon: Icon, match }) => {
          const on = match(pathname);
          return (
            <NavLink key={to} to={to} aria-current={on ? 'page' : undefined} className={`relative flex h-[58px] flex-col items-center justify-center gap-1 whitespace-nowrap text-[10.5px] no-underline transition-colors duration-200 ${on ? 'font-medium text-basil hover:text-basil' : 'font-normal text-basil-muted hover:text-basil-muted'}`}>
              {on && <motion.span layoutId="tab-line" aria-hidden="true" transition={{ type: 'spring', stiffness: 500, damping: 40 }} className="absolute inset-x-0 top-0 mx-auto h-[2px] w-6 rounded-full bg-basil" />}
              <Icon size={20} strokeWidth={on ? 1.9 : 1.5} />
              <span>{label}</span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
