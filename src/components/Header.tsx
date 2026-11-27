// Plain editorial header: logo left, a few text links, one "Book a session" button. Frosted white with a hairline
// underneath; over the landing-page film and the deep-blue page openings (computers) it is clear with white text
// until you scroll.
// Phones: a simple full-screen menu.
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Menu, X } from 'lucide-react';
import { useSettings } from '@/hooks/useData';
import { useI18n } from '@/lib/i18n';

export function Header() {
  const { t, lang, setLang } = useI18n();
  const s = useSettings();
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
          <img src={s.logo_url || '/logo.svg'} alt="" className="h-9 w-9 sm:h-10 sm:w-10" />
          <span className="whitespace-nowrap font-sans text-[16px] font-semibold tracking-[-0.01em]">Basil Media</span>
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-7 lg:flex">
          {links.map(([to, label]) => (
            <NavLink key={to} to={to} className={({ isActive }) => `nav-link whitespace-nowrap text-[14.5px] font-normal no-underline ${clear ? 'text-white/85 hover:text-white' : 'text-basil-ink/75 hover:text-basil'} ${isActive ? 'is-active' : ''}`}>{label}</NavLink>
          ))}
        </nav>
        <div className="flex items-center gap-2 sm:gap-5">
          <button type="button" onClick={() => setLang(lang === 'en' ? 'sw' : 'en')} aria-label="Switch language" className={`hidden border-0 bg-transparent p-0 text-[13px] font-medium tracking-[0.06em] sm:block ${clear ? 'text-white/80 hover:text-white' : 'text-basil-muted hover:text-basil-ink'}`}>{lang === 'en' ? 'SW' : 'EN'}</button>
          <Link to="/find-me" className={`hidden whitespace-nowrap text-[14.5px] no-underline xl:block ${clear ? 'text-white/85 hover:text-white' : 'text-basil-ink/75 hover:text-basil-ink'}`}>{t('findPhotos')}</Link>
          <Link to="/#book" className={`flex h-10 items-center whitespace-nowrap rounded-full px-4 text-[14px] font-medium no-underline transition-[background-color,color,box-shadow,transform] duration-300 hover:-translate-y-px sm:px-5 ${clear ? 'bg-basil text-white hover:bg-[#0A64A6] hover:text-white sm:bg-white sm:text-[#0A2F5C] sm:hover:bg-white sm:hover:text-[#0A2F5C] sm:hover:shadow-[0_10px_24px_-12px_rgba(0,0,0,0.5)]' : 'bg-basil text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.16)] hover:bg-[#0A64A6] hover:text-white hover:shadow-[0_10px_24px_-12px_rgba(12,113,185,0.7)]'}`}><span className="sm:hidden">Book</span><span className="hidden sm:inline">{t('book')}</span></Link>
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
