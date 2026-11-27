// Landing-page work showcase: a big player on top for the chosen piece (its poster; the film itself only downloads when "Watch" opens the pop-up player) and
// every other piece in one row beneath it, so all of them are seen; tap one to bring it up. Auto-advances,
// swipes on phones. Portrait films stay
// portrait — they sit on a soft blurred copy of their own poster, so the stage never changes size.
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Camera, ChevronLeft, ChevronRight, ExternalLink, Play } from 'lucide-react';
import { parseVideo, type Orientation } from '@/lib/video';
import { useCover } from '@/lib/useCover';
import { gradient } from '@/components/Media';

export type ShowItem = { id: string; title: string; url: string; link?: string; poster: string; sub: string; shape: Orientation; desc?: string; client?: string };
const DWELL = 7000;

export function WorkShowcase({ items, onOpen }: { items: ShowItem[]; onOpen: (i: number) => void }) {
  const [i, setI] = useState(0);
  const [hover, setHover] = useState(false);
  const [dir, setDir] = useState(1);
  const strip = useRef<HTMLOListElement>(null);
  const n = items.length;
  const cur = items[Math.min(i, n - 1)];
  const reduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const paused = hover || reduce;

  const go = (to: number) => { setDir(to > i || (i === n - 1 && to === 0) ? 1 : -1); setI(((to % n) + n) % n); };
  useEffect(() => {
    if (paused || n < 2) return;
    const t = setTimeout(() => go(i + 1), DWELL);
    return () => clearTimeout(t);
  }); // re-armed every render on purpose: any change of slide or pause restarts the clock
  // keep the playing item visible in the row below (scrolls the row only, never the page)
  useEffect(() => {
    const row = strip.current, card = row?.children[i] as HTMLElement | undefined;
    if (!row || !card) return;
    const left = card.offsetLeft - (row.clientWidth - card.offsetWidth) / 2;
    row.scrollTo({ left: Math.max(0, left), behavior: reduce ? 'auto' : 'smooth' });
  }, [i, reduce]);
  const nudge = (d: number) => strip.current?.scrollBy({ left: d * strip.current.clientWidth * 0.8, behavior: 'smooth' });

  if (!cur) return null;
  return (
    <div onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
      {/* PLAYER — the chosen piece, big */}
      <motion.div
        className="relative aspect-square w-full touch-pan-y overflow-hidden rounded-[4px] bg-[#0B0D10] sm:aspect-[16/9] lg:aspect-auto lg:h-[540px]"
        drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={0.18}
        onDragEnd={(_, d) => { if (d.offset.x < -60) go(i + 1); else if (d.offset.x > 60) go(i - 1); }}
      >
        <AnimatePresence initial={false} custom={dir} mode="popLayout">
          <motion.div key={cur.id} custom={dir} className="absolute inset-0"
            initial={{ opacity: 0, x: dir * 40, scale: 1.02 }} animate={{ opacity: 1, x: 0, scale: 1 }} exit={{ opacity: 0, x: dir * -40 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}>
            <Stage item={cur} index={i} onOpen={() => onOpen(i)} />
          </motion.div>
        </AnimatePresence>
        {n > 1 && (
          <>
            <button type="button" onClick={() => go(i - 1)} aria-label="Previous" className="absolute left-4 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 bg-black/20 text-white transition hover:border-white hover:bg-black/40 sm:flex"><ChevronLeft size={18} strokeWidth={1.6} /></button>
            <button type="button" onClick={() => go(i + 1)} aria-label="Next" className="absolute right-4 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 bg-black/20 text-white transition hover:border-white hover:bg-black/40 sm:flex"><ChevronRight size={18} strokeWidth={1.6} /></button>
          </>
        )}
      </motion.div>

      {/* UP NEXT — every piece in one row beneath the player; tap one to bring it up */}
      {n > 1 && (
        <div className="mt-8 sm:mt-10">
          <div className="mb-4 flex items-center justify-between gap-3">
            <span className="kicker">{items.some((x) => x.url) ? 'MORE FILMS' : 'MORE GALLERIES'}</span>
            <span className="hidden gap-1.5 sm:flex">
              <button type="button" onClick={() => nudge(-1)} aria-label="Scroll left" className="flex h-10 w-10 items-center justify-center rounded-full border border-basil-edge bg-transparent text-basil-ink transition hover:border-basil-ink"><ChevronLeft size={16} strokeWidth={1.6} /></button>
              <button type="button" onClick={() => nudge(1)} aria-label="Scroll right" className="flex h-10 w-10 items-center justify-center rounded-full border border-basil-edge bg-transparent text-basil-ink transition hover:border-basil-ink"><ChevronRight size={16} strokeWidth={1.6} /></button>
            </span>
          </div>
          <ol ref={strip} className="scrollbar-none relative -mx-5 m-0 flex list-none snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-5 px-5 py-1 sm:mx-0 sm:gap-5 sm:scroll-px-0 sm:px-0">
            {items.map((x, k) => (
              <li key={x.id} className="w-[42vw] max-w-[190px] shrink-0 snap-start sm:w-[200px] sm:max-w-none lg:w-[224px]">
                <button type="button" onClick={() => go(k)} aria-current={k === i} aria-label={`Show ${x.title}`}
                  className={`group block w-full rounded-2xl border-0 bg-transparent p-0 text-left transition duration-300 ${k === i ? '' : 'opacity-75 hover:opacity-100'}`}>
                  <span className="relative block aspect-[16/10] overflow-hidden rounded-[4px] bg-basil-mist">
                    <Thumb item={x} index={k} />
                                        {k === i
                      ? <span className="keep-light absolute left-2 top-2 flex items-center gap-1.5 rounded-full bg-white px-2 py-0.5 text-[10.5px] font-medium text-[#11141A]"><Bars paused={paused} />Now {x.url ? 'playing' : 'showing'}</span>
                      : x.url && <span className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-black/40 text-white transition group-hover:bg-white group-hover:text-[#11141A]"><Play size={10} /></span>}
                    {k === i && (
                      <span className="absolute inset-x-0 bottom-0 h-[2px] bg-white/25">
                        <motion.span key={`${cur.id}-${paused}`} className="block h-full origin-left bg-white" initial={{ scaleX: 0 }} animate={{ scaleX: paused ? 0 : 1 }} transition={{ duration: paused ? 0 : DWELL / 1000, ease: 'linear' }} />
                      </span>
                    )}
                  </span>
                  <span className="mt-3 block truncate text-[12px] text-basil-muted">{x.sub}</span>
                  <span className="mt-0.5 line-clamp-2 text-[14px] leading-snug text-basil-ink">{x.title}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}

function Stage({ item, index, onOpen }: { item: ShowItem; index: number; onOpen: () => void }) {
  const poster = useCover(item.link, item.poster);
  const v = parseVideo(item.url);
  const portrait = item.shape === 'portrait';
  const media = portrait ? 'h-full w-auto max-w-full aspect-[9/16] object-cover' : 'h-full w-full object-cover';

  return (
    <div className="relative flex h-full w-full items-center justify-center" style={{ background: gradient(index) }}>
      {/* soft backdrop from the poster, so portrait films and odd photos never leave bare bars */}
      {poster && <img src={poster} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full scale-110 object-cover opacity-60 blur-2xl" />}
      {v.kind === 'file' && !poster
        ? <video src={v.src} muted playsInline preload="metadata" className={`relative ${media}`} />
        : poster
          ? <img src={poster} alt="" className={`relative ${media} object-top`} />
          : <span className="relative flex flex-col items-center gap-1 text-white/85"><Camera size={30} /><span className="text-[10px] font-bold uppercase tracking-[0.18em]">Photo gallery</span></span>}
      <span className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 sm:p-8">
        <div className="min-w-0 text-left">
          <span className="block text-[12px] uppercase tracking-[0.14em] text-white/70">{item.sub}</span>
          <b className="mt-2 line-clamp-2 font-display text-[20px] leading-tight text-white sm:text-[28px]">{item.title}</b>
        </div>
        {item.url
          ? <button type="button" onClick={onOpen} className="keep-light flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border-0 bg-white px-5 text-[14px] font-medium text-[#11141A] transition hover:bg-white/90"><Play size={13} /><span className="sm:hidden">Watch</span><span className="hidden sm:inline">Watch full film</span></button>
          : <button type="button" onClick={onOpen} className="keep-light flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border-0 bg-white px-5 text-[14px] font-medium text-[#11141A] transition hover:bg-white/90"><ExternalLink size={14} />View photos</button>}
      </div>
    </div>
  );
}

/** Three little equaliser bars on the item that is playing. */
function Bars({ paused }: { paused: boolean }) {
  return (
    <span aria-hidden="true" className="flex h-2.5 items-end gap-[2px]">
      {[0, 1, 2].map((k) => <motion.span key={k} className="w-[2px] rounded-full bg-[#11141A]" animate={paused ? { height: 4 } : { height: [3, 10, 5, 9, 3] }} transition={{ duration: 0.9, repeat: Infinity, delay: k * 0.15 }} />)}
    </span>
  );
}

function Thumb({ item, index }: { item: ShowItem; index: number }) {
  const poster = useCover(item.link, item.poster);
  return (
    <span className="absolute inset-0 block transition duration-500 group-hover:scale-105" style={{ background: gradient(index) }}>
      {poster ? <img src={poster} alt="" className="h-full w-full object-cover object-top" /> : <Camera size={18} className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-white/80" />}
    </span>
  );
}
