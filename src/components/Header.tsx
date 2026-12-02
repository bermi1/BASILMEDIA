// Plain editorial header: logo left, a few text links, one "Book a session" button. Frosted white with a hairline
// underneath; over the landing-page film and the photo page openings (computers) it is clear with white text
// until you scroll.
// Phones: a simple full-screen menu.
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Menu, X } from 'lucide-react';
import { useI18n } from '@/lib/i18n';

export function Header() {
  const { t, lang, setLang } = useI18n();
  const loc = useLocation();
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);
  useEffect(() => setOpen(false), [loc.pathname, loc.hash]);
  useEffect(() => {
    const on = () => setSolid(scrollY > 24);
    on();
    addEventListener('scroll', on, { passive: true });
    return () => removeEventListener('scroll', on);
  }, []);
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, [open]);
  // Clear over the landing-page film and the blue page openings, on computers, before scrolling.
  const clear = /^\/($|services$|our-work$|about$|contact$|health-news$)/.test(loc.pathname) && !solid && !open;
  const ink = clear ? 'text-basil-ink sm:text-white' : 'text-basil-ink';
  const links: [string, string][] = [['/services', t('services')], ['/our-work', t('ourWork')], ['/about', t('about')], ['/health-news', 'News'], ['/contact', t('contact')]];

  return (
    <header className={`site-header fixed inset-x-0 top-0 z-40 pt-[env(safe-area-inset-top)] ${clear ? 'is-clear' : ''}`}>
      <div className="container-bm flex h-[60px] items-center justify-between gap-4 sm:h-[72px]">
        <Link to="/" aria-label="Basil Media home" className={`flex items-center gap-2.5 no-underline ${clear ? 'text-basil-ink hover:text-basil-ink sm:text-white sm:hover:text-white' : 'text-basil-ink hover:text-basil-ink'}`}>
          {/* the original Basil Media logo only (blue; white while the header floats over the home film) */}
          <img src="/brand/basil-media-logo.svg" alt="Basil Media" className={`h-11 w-auto sm:h-[58px] ${clear ? 'sm:hidden' : ''}`} />
          {clear && <img src="/brand/basil-media-logo-white.svg" alt="" aria-hidden="true" className="hidden h-[58px] w-auto sm:block" />}
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-7 lg:flex">
          {links.map(([to, label]) => (
            <NavLink key={to} to={to} className={({ isActive }) => `nav-link whitespace-nowrap text-[14.5px] font-normal no-underline ${clear ? 'text-white/85 hover:text-white' : 'text-basil-ink/75 hover:text-basil'} ${isActive ? 'is-active' : ''}`}>{label}</NavLink>
          ))}
        </nav>
        <div className="flex items-center gap-2 sm:gap-5">
          <button type="button" onClick={() => setLang(lang === 'en' ? 'sw' : 'en')} aria-label="Switch language" className={`hidden border-0 bg-transparent p-0 text-[13px] font-medium tracking-[0.06em] sm:block ${clear ? 'text-white/80 hover:text-white' : 'text-basil-muted hover:text-basil-ink'}`}>{lang === 'en' ? 'SW' : 'EN'}</button>
          <Link to="/find-me" className={`hidden whitespace-nowrap text-[14.5px] no-underline xl:block ${clear ? 'text-white/85 hover:text-white' : 'text-basil-ink/75 hover:text-basil-ink'}`}>{t('findPhotos')}</Link>
          <Link to="/#book" className={`flex h-10 items-center whitespace-nowrap rounded-full px-4 text-[14px] font-medium no-underline transition-colors duration-200 sm:px-5 ${clear ? 'bg-basil text-white hover:bg-[#0A5A94] hover:text-white sm:bg-white sm:text-[#0E1726] sm:hover:bg-[#F6F3EE] sm:hover:text-[#0E1726]' : 'bg-basil text-white hover:bg-[#0A5A94] hover:text-white'}`}><span className="sm:hidden">Book</span><span className="hidden sm:inline">{t('book')}</span></Link>
          <button type="button" onClick={() => setOpen(!open)} aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} className={`-mr-2 flex h-10 w-10 items-center justify-center border-0 bg-transparent lg:hidden ${ink}`}>{open ? <X size={22} strokeWidth={1.6} /> : <Menu size={22} strokeWidth={1.6} />}</button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav aria-label="Menu" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.22, ease: 'easeOut' }}
            className="site-menu fixed inset-x-0 bottom-0 top-[calc(60px+env(safe-area-inset-top))] overflow-y-auto border-t border-basil-line sm:top-[calc(72px+env(safe-area-inset-top))] lg:hidden">
            <div className="container-bm flex min-h-full flex-col pb-28 pt-4">
              <ul className="m-0 list-none p-0">
                {[...links, ['/find-me', t('findPhotos')] as [string, string]].map(([to, label], i) => (
                  <motion.li key={to} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.04 + i * 0.03, ease: [0.22, 1, 0.36, 1] }} className="border-b border-basil-line">
                    <NavLink to={to} className={({ isActive }) => `flex items-center justify-between py-4 font-display text-[28px] font-normal leading-tight no-underline ${isActive ? 'text-basil' : 'text-basil-ink hover:text-basil-ink'}`}>{label}<ArrowRight size={18} strokeWidth={1.5} className="text-basil" /></NavLink>
                  </motion.li>
                ))}
              </ul>
              <div className="mt-8 flex items-center justify-between text-[15px]">
                <button type="button" onClick={() => setLang(lang === 'en' ? 'sw' : 'en')} className="border-0 bg-transparent p-0 text-[15px] text-basil-ink">{lang === 'en' ? 'Kiswahili' : 'English'}</button>
                <Link to="/login" className="text-basil-muted no-underline">{t('login')}</Link>
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
