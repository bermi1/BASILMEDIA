// Full-screen "under development" mask shown in place of every public page while the site is being finished.
// The back office (/login, /os, /admin) still works. Staff can see the real site with ?preview=1 (remembered on
// that browser) and turn the mask back on with ?preview=0. Switch the mask off for everyone with SITE_LOCKED.
import { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { PublicLayout } from '@/components/PublicLayout';

export const SITE_LOCKED = false;

function previewing() {
  try {
    const q = new URLSearchParams(location.search).get('preview');
    if (q === '1') localStorage.setItem('bm-preview', '1');
    if (q === '0') localStorage.removeItem('bm-preview');
    return localStorage.getItem('bm-preview') === '1';
  } catch { return false; }
}

/** Shows the mask instead of the page; `bare` pages (galleries, showcases) open without the site header. */
export function PublicGate({ bare = false }: { bare?: boolean }) {
  if (SITE_LOCKED && !previewing()) return <ComingSoon />;
  return bare ? <Outlet /> : <PublicLayout />;
}

export default function ComingSoon() {
  useEffect(() => { document.title = 'Basil Media — Coming soon'; }, []);
  return (
    <main className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[#072B4E] px-6 text-center text-white">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,rgba(12,113,185,0.45),transparent_65%)]" />
      <div className="relative flex flex-col items-center">
        <img src="/brand/basil-media-logo-white.svg" alt="Basil Media" className="h-14 w-auto sm:h-20" />
        <span className="mt-12 text-[12px] uppercase tracking-[0.28em] text-[#8CCBFA]">Under development</span>
        <h1 style={{ fontFamily: "Newsreader, Georgia, serif" }} className="m-0 mt-4 font-display text-[44px] font-normal leading-[1.05] sm:text-[72px]">Coming soon</h1>
        <p className="m-0 mt-6 max-w-[38ch] text-[15px] leading-relaxed text-white/75 sm:text-[17px]">
          Our new website is on its way. Film, photography and live streaming from Dar es Salaam.
        </p>
      </div>
      <span className="absolute bottom-6 text-[12px] text-white/50">© {new Date().getFullYear()} Basil Media</span>
    </main>
  );
}
