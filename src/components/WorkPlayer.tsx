// Pop-up player for a film or photo gallery on the flat navy: the piece plays large (~75vw on computers; portrait
// films stay tall) with the arrows outside its frame, and its category, title, client and description beneath it, and a short "want something like this?" booking form.
// ← / → move through the list, Esc or the backdrop closes it. Used by Our Work and the landing page.
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Camera, ChevronLeft, ChevronRight, ExternalLink, X } from 'lucide-react';
import { useCover } from '@/lib/useCover';
import { VideoEmbed } from './VideoEmbed';
import { BookingForm } from './BookingForm';
import type { Orientation } from '@/lib/video';

export type WorkPiece = { id: string; title: string; url: string; link?: string; poster: string; sub: string; shape: Orientation; desc?: string; client?: string };

export function WorkPlayer({ items, index, onIndex, onClose }: { items: WorkPiece[]; index: number | null; onIndex: (i: number) => void; onClose: () => void }) {
  const open = index !== null && !!items[index];
  useEffect(() => {
    if (!open) return;
    const n = items.length;
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if ((e.target as HTMLElement)?.closest?.('input, textarea')) return;
      if (e.key === 'ArrowRight') onIndex(((index ?? 0) + 1) % n);
      if (e.key === 'ArrowLeft') onIndex(((index ?? 0) - 1 + n) % n);
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    addEventListener('keydown', key);
    return () => { removeEventListener('keydown', key); document.body.style.overflow = prev; };
  }, [open, index, items.length, onClose, onIndex]);

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div key="work-player" role="dialog" aria-modal="true" aria-label={items[index!].title}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}
          className="pub on-dark fixed inset-0 z-[90] overflow-y-auto bg-[#072B4E]" onClick={(e) => e.target === e.currentTarget && onClose()}>
          <Piece key={items[index!].id} item={items[index!]} many={items.length > 1}
            onPrev={() => onIndex((index! - 1 + items.length) % items.length)} onNext={() => onIndex((index! + 1) % items.length)} onClose={onClose} />
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

function Piece({ item, many, onPrev, onNext, onClose }: { item: WorkPiece; many: boolean; onPrev: () => void; onNext: () => void; onClose: () => void }) {
  const poster = useCover(item.link, item.poster);
  const [book, setBook] = useState(false);
  const portrait = item.shape === 'portrait';
  const isVideo = !!item.url;
  const btn = 'flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/40 bg-transparent text-white transition hover:border-white hover:bg-white/10';
  // Landscape films and galleries play at ~75% of the screen width on computers (never taller than the screen
  // allows); portrait films keep their height cap. The arrows sit outside the frame, never on the picture.
  const frame = portrait
    ? 'h-[min(78vh,760px)] aspect-[9/16] max-w-full [&>*]:h-full'
    : 'w-full lg:w-[min(75vw,calc((100vh-190px)*16/9))]';
  return (
    <motion.div initial={{ opacity: 0, y: 24, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="mx-auto flex min-h-full w-full flex-col items-center justify-center gap-6 px-3 py-16 sm:px-6 lg:gap-8 lg:py-12"
      onClick={(e) => e.target === e.currentTarget && onClose()}>
      <button type="button" onClick={onClose} aria-label="Close" className={`${btn} fixed right-3 top-3 z-10 sm:right-5 sm:top-5`}><X size={20} /></button>

      {/* THE PIECE, with the arrows outside its frame on computers */}
      <div className="flex w-full items-center justify-center gap-4 xl:gap-6">
        {many && <button type="button" onClick={onPrev} aria-label="Previous" className={`${btn} hidden lg:flex`}><ChevronLeft size={20} /></button>}
        <div className={`relative ${portrait ? '' : 'w-full lg:w-auto'}`}>
          {isVideo ? (
            <div className={`overflow-hidden rounded-[4px] bg-black ${frame}`}>
              <VideoEmbed url={item.url} title={item.title} poster={poster} autoPlay aspect={portrait ? '9 / 16' : '16 / 9'} />
            </div>
          ) : (
            <a href={item.link} target="_blank" rel="noreferrer" className={`group relative block overflow-hidden rounded-[4px] ${frame}`}>
              {poster
                ? <img src={poster} alt={item.title} className="aspect-[16/10] w-full object-cover transition duration-700 group-hover:scale-[1.03]" />
                : <span className="flex aspect-[16/10] w-full items-center justify-center bg-white/5 text-white/80"><Camera size={36} /></span>}
              <span className="absolute bottom-4 left-4 flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-[13px] font-medium text-[#0E1726]">Open the gallery <ExternalLink size={14} /></span>
            </a>
          )}
        </div>
        {many && <button type="button" onClick={onNext} aria-label="Next" className={`${btn} hidden lg:flex`}><ChevronRight size={20} /></button>}
      </div>

      {/* ABOUT IT + BOOK — beneath the piece, as wide as a landscape film */}
      <aside className="grid w-full max-w-[min(75vw,1080px)] gap-6 text-white max-lg:max-w-[640px] lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-12">
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-4">
            <span className="text-[12px] uppercase tracking-[0.14em] text-[#8CCBFA]">{item.sub}</span>
            {many && <span className="flex gap-2 lg:hidden">
              <button type="button" onClick={onPrev} aria-label="Previous" className={btn}><ChevronLeft size={20} /></button>
              <button type="button" onClick={onNext} aria-label="Next" className={btn}><ChevronRight size={20} /></button>
            </span>}
          </div>
          <h2 className="m-0 font-display text-[26px] leading-tight sm:text-[26px]">{item.title}</h2>
          {item.client && <p className="m-0 text-[13px] text-white/70">For {item.client}</p>}
          <p className="m-0 text-[14.5px] leading-relaxed text-white/80">
            {item.desc || (isVideo ? 'Filmed, edited and delivered by the Basil Media crew in Dar es Salaam.' : 'Photographed and delivered by Basil Media as a private online gallery.')}
          </p>
        </div>
        <AnimatePresence mode="wait" initial={false}>
          {book ? (
            <motion.div key="form" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <BookingForm interest={{ title: item.title, category: item.sub }} />
            </motion.div>
          ) : (
            <motion.div key="cta" className="flex flex-wrap content-start gap-2 lg:justify-end lg:pt-6" exit={{ opacity: 0 }}>
              <button type="button" onClick={() => setBook(true)} className="btn-white">Book something like this <ArrowRight size={16} strokeWidth={1.8} /></button>
              {!isVideo && item.link && <a href={item.link} target="_blank" rel="noreferrer" className="btn-ghost">View photos <ExternalLink size={14} /></a>}
            </motion.div>
          )}
        </AnimatePresence>
      </aside>
    </motion.div>
  );
}
