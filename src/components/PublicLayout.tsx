import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { NewGalleryPopup } from './NewGalleryPopup';
import { AnimatePresence, motion } from 'framer-motion';
import { Header } from './Header';
import { Footer } from './Footer';
import { ChatWidget } from './ChatWidget';
import { MobileTabBar } from './MobileTabBar';

export function PublicLayout() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      // The new page fades in after the old one, and pictures and lists above the target keep loading and
      // pushing it down. So: wait for the target, scroll to it, then keep it in place while the page grows
      // (for up to 4 s) — and stop at once if the visitor scrolls by themselves.
      let tries = 0, stop = false, t = 0, end = 0, poll = 0;
      const quit = () => { stop = true; clearTimeout(poll); };
      const find = () => {
        const el = document.getElementById(hash.slice(1));
        if (!el) { if (tries++ < 30) t = window.setTimeout(find, 100); return; }
        el.scrollIntoView({ behavior: 'smooth' });
        // after the smooth scroll has had time to arrive, keep the target near the top while the page grows
        const keep = () => {
          if (stop) return;
          // look the target up again each time: the page can re-render it as it finishes entering
          const cur = document.getElementById(hash.slice(1));
          if (!cur) { poll = window.setTimeout(keep, 150); return; }
          const top = cur.getBoundingClientRect().top;
          if (top > 140 || top < -20) window.scrollTo({ top: window.scrollY + top - 72, behavior: 'instant' as ScrollBehavior });
          poll = window.setTimeout(keep, 150);
        };
        poll = window.setTimeout(keep, 900);
        end = window.setTimeout(quit, 4500);
      };
      addEventListener('wheel', quit, { passive: true, once: true });
      addEventListener('touchstart', quit, { passive: true, once: true });
      t = window.setTimeout(find, 80);
      return () => { clearTimeout(t); clearTimeout(end); quit(); removeEventListener('wheel', quit); removeEventListener('touchstart', quit); };
    }
    scrollTo({ top: 0 });
  }, [pathname, hash]);
  return (
    <div className="theme-auto relative min-h-screen bg-white pb-[58px] md:pb-0">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-white focus:p-3">Skip to content</a>
      <Header />
      <AnimatePresence mode="wait" initial={false}>
        <motion.main id="main" key={pathname} className={/^\/($|services|our-work|about|contact|health-news$|subscribe|find-me)/.test(pathname) ? '' : 'pt-24'} initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { duration: 0.32, ease: [0.22, 1, 0.36, 1] } }} exit={{ opacity: 0, transition: { duration: 0.14, ease: 'easeIn' } }}>
          <Outlet />
          <NewGalleryPopup />
        </motion.main>
      </AnimatePresence>
      {/* Phones: only the landing page carries the footer; the tab bar does the rest. */}
      <div className={pathname === '/' ? '' : 'hidden md:block'}><Footer /></div>
      <ChatWidget />
      <MobileTabBar />
    </div>
  );
}
