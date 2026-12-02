// LANDING PAGE (approved design): a bolder, international-standard landing page
// in Basil Media's own identity (Newsreader serif + Inter, logo blue and white). It borrows principles, not
// looks: a film-led opening, photo-led sections, smooth scroll-in motion, and a work grid whose picture expands
// smoothly into the player (shared-element animation), sliding from one film to the next.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useScroll, useTransform, type Variants } from 'framer-motion';
import { ArrowRight, ArrowUpRight, ChevronDown, ChevronLeft, ChevronRight, Play, X } from 'lucide-react';
import { settingsReady, useRows, useSettings } from '@/hooks/useData';
import { useSeo } from '@/hooks/useSeo';
import { useCover } from '@/lib/useCover';
import { BookingForm } from '@/components/BookingForm';
import { HeroSlides } from '@/components/HeroSlides';
import { VideoEmbed } from '@/components/VideoEmbed';
import { parseVideo, videoOrientation } from '@/lib/video';

const EASE = [0.22, 1, 0.36, 1] as const;
const rise: Variants = { hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE } } };
const stagger: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.08 } } };
// Basil Media's own display face (Newsreader serif, as on the site) — not a borrowed look
const display = { fontFamily: '"Newsreader", Georgia, serif', fontWeight: 400, letterSpacing: '-0.025em' } as const;

/** A block that rises into view (like jackiemalvis.com) — triggered a little before it reaches the screen. */
function Rise({ children, className = '', as = 'div' }: { children: React.ReactNode; className?: string; as?: 'div' | 'section' }) {
  const M = as === 'section' ? motion.section : motion.div;
  return <M className={className} variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true, margin: '0px 0px -10% 0px' }}>{children}</M>;
}

// Built-in photos used only while a service has no picture in the admin
const TILES = [
  { name: 'Video Production', img: '/media/work/work-1-poster.webp' },
  { name: 'Photography', img: '/img/services/photographer-event.webp' },
  { name: 'Live Streaming', img: '/img/services/video-crew-conference.webp' },
  { name: 'Documentaries', img: '/media/work/work-5-poster.webp' },
  { name: 'Digital Marketing', img: '/img/services/editing-studio.webp' },
  { name: 'Event Coverage', img: '/img/services/event-coverage-team.webp' },
];

type Film = { id: string; title: string; category: string; url: string; poster: string; portrait: boolean };

export default function Landing() {
  const s = useSettings();
  const { rows: allPartners } = useRows('partners');
  const partners = allPartners.filter((p, i, a) => a.findIndex((q) => q.name.trim().toLowerCase() === p.name.trim().toLowerCase()) === i);
  const { rows: projects } = useRows('projects_public', { publishedOnly: true });
  const { rows: services } = useRows('services', { publishedOnly: true });
  const films: Film[] = useMemo(() => projects
    .filter((p) => parseVideo(p.video_url).kind !== 'none' && p.category !== 'Photo Stories')
    .map((p) => ({ id: p.id, title: p.title, category: p.category, url: p.video_url, poster: p.image_url, portrait: videoOrientation(p.video_url, (p as { orientation?: string }).orientation) === 'portrait' })), [projects]);
  const [open, setOpen] = useState<number | null>(null);
  // Service tiles come from Website → Services in the admin: the first six published services, in the admin's
  // order, each with its own picture (a built-in photo stands in until one is uploaded).
  const serviceTiles = services.slice(0, 6).map((x, k) => ({ id: x.id, slug: x.slug, name: x.title, img: x.image_url || TILES[k % TILES.length].img }));
  const { rows: testimonials } = useRows('testimonials', { publishedOnly: true, columns: 'id,company,quote,rating,sort_order,published' });
  const galleries = projects.filter((p) => p.category === 'Photo Stories' || /pixieset\.com/i.test(p.external_url ?? ''));
  useSeo('Basil Media — Film, Photography & Live Streaming in Dar es Salaam', s.hero_subtitle);

  // hero: the wordmark drifts up and fades as you scroll away (subtle parallax)
  const hero = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: hero, offset: ['start start', 'end start'] });
  const markY = useTransform(scrollYProgress, [0, 1], [0, 140]);
  const markO = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  const quote = (s.ceo_message || 'Through the power of visual storytelling, we bring ideas to life, capture meaningful moments, and amplify stories that inspire change.').split(/(?<=\.)\s/)[0].replace(/^“|”$/g, '');

  return (
    <div className="bg-white text-[#0E1726]">
      {/* HERO — full-screen film, giant wordmark */}
      <section ref={hero} className="relative flex h-[78svh] min-h-[460px] items-end overflow-hidden bg-[#072B4E] text-white sm:h-[100svh]">
        <div className="absolute inset-0"><HeroSlides images={[]} video={s.hero_video_url} /></div>
        <div className="absolute inset-0" style={{ background: 'linear-gradient(0deg, rgba(7,43,78,0.85) 0%, rgba(7,43,78,0.2) 45%, rgba(7,43,78,0.35) 100%)' }} />
        <motion.div style={{ y: markY, opacity: markO }} className="relative w-full px-5 pb-16 text-center sm:pb-24">
          <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease: EASE }}
            className="m-0 leading-[0.9]" style={{ ...display, fontSize: 'clamp(60px, 12vw, 200px)' }}>Basil Media</motion.h1>
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45, duration: 0.8, ease: EASE }} className="mt-7 flex flex-wrap justify-center gap-3 sm:mt-9">
            <a href="#book" className="inline-flex h-12 items-center gap-2 bg-white px-7 text-[13px] font-semibold uppercase tracking-[0.14em] text-[#072B4E] no-underline transition hover:bg-[#8CCBFA] hover:text-[#072B4E]">Book us <ArrowRight size={16} /></a>
            <Link to="/contact" className="inline-flex h-12 items-center gap-2 border border-white/70 px-7 text-[13px] font-semibold uppercase tracking-[0.14em] text-white no-underline transition hover:bg-white/10 hover:text-white">Contact us</Link>
          </motion.div>
        </motion.div>
        <a href="#who" aria-label="Scroll down" className="absolute bottom-5 left-1/2 flex -translate-x-1/2 flex-col items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.3em] text-white/70 no-underline">
          Scroll <motion.span animate={{ y: [0, 8, 0] }} transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}><ChevronDown size={16} /></motion.span>
        </a>
      </section>

      {/* WHO WE ARE — split: bold title + words, team photo */}
      <Rise as="section" className="mx-auto grid max-w-[1200px] items-center gap-10 px-5 py-20 sm:px-8 lg:grid-cols-2 lg:gap-16 lg:py-28">
        <motion.div variants={rise} id="who">
          <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#0C71B9]">Who we are</div>
          <h2 className="m-0 mt-3 leading-[1.02] text-[#072B4E]" style={{ ...display, fontSize: 'clamp(40px, 5.4vw, 76px)' }}>Stories that move <em className="text-[#0C71B9]">Tanzania</em></h2>
          <p className="m-0 mt-6 max-w-[52ch] text-[16px] leading-relaxed text-[#556070]">{s.home_about_text}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/about" className="inline-flex h-12 items-center gap-2 bg-[#0C71B9] px-6 text-[13px] font-semibold uppercase tracking-[0.12em] text-white no-underline transition hover:bg-[#0A5A94] hover:text-white">Our story <ArrowRight size={16} /></Link>
            <Link to="/#book" className="inline-flex h-12 items-center gap-2 border border-[#0E1726]/20 px-6 text-[13px] font-semibold uppercase tracking-[0.12em] text-[#0E1726] no-underline transition hover:border-[#0C71B9] hover:text-[#0C71B9]">Work with us</Link>
          </div>
        </motion.div>
        <motion.div variants={rise} className="relative">
          <img src={s.about_image_url || '/img/team/basil-media-team.webp'} alt="The Basil Media team" className="aspect-[4/5] w-full object-cover sm:aspect-[5/4]" />
          <span className="absolute -bottom-4 -left-4 hidden h-24 w-24 bg-[#0C71B9] sm:block" aria-hidden="true" />
        </motion.div>
      </Rise>

      {/* SERVICES — photo tiles with big labels (hover: picture zooms, arrow slides) */}
      <section className="bg-[#F6F3EE] py-20 lg:py-28">
        <Rise className="mx-auto max-w-[1200px] px-5 sm:px-8">
          <motion.div variants={rise} className="mb-10 flex items-end justify-between gap-6">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#0C71B9]">What we do</div>
              <h2 className="m-0 mt-3 leading-none text-[#072B4E]" style={{ ...display, fontSize: 'clamp(36px, 4.6vw, 64px)' }}>Our services</h2>
            </div>
            <Link to="/services" className="hidden items-center gap-1.5 text-[13px] font-semibold uppercase tracking-[0.12em] text-[#0C71B9] no-underline sm:inline-flex">All services <ArrowRight size={15} /></Link>
          </motion.div>
          <div className="grid grid-cols-2 gap-1.5 sm:gap-2 lg:grid-cols-3">
            {serviceTiles.map((t) => (
              <motion.div variants={rise} key={t.id}>
                <Link to={`/services#${t.slug}`} className="group relative block aspect-[4/3] overflow-hidden bg-[#072B4E] no-underline">
                  <img src={t.img} alt={t.name} className="h-full w-full object-cover opacity-90 transition duration-700 ease-out group-hover:scale-[1.07] group-hover:opacity-100" />
                  <span className="absolute inset-0 bg-gradient-to-t from-[#072B4E]/90 via-[#072B4E]/25 to-transparent" />
                  <span className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2 sm:bottom-5 sm:left-5 sm:right-5">
                    <span className="leading-none text-white" style={{ ...display, fontSize: 'clamp(20px, 2.4vw, 34px)' }}>{t.name}</span>
                    <ArrowUpRight className="shrink-0 text-[#8CCBFA] transition duration-500 group-hover:-translate-y-1 group-hover:translate-x-1" size={22} />
                  </span>
                </Link>
              </motion.div>
            ))}
          </div>
        </Rise>
      </section>

      {/* TRUSTED BY — every partner, in full colour, two still rows on white */}
      {partners.length > 0 && (
        <section className="border-b border-[#E4E0D8] bg-white py-14 sm:py-20">
          <Rise className="mx-auto max-w-[1200px] px-5 sm:px-8">
            <motion.div variants={rise} className="mb-8 text-center text-[11px] font-semibold uppercase tracking-[0.24em] text-[#0C71B9] sm:mb-12">Trusted by Tanzania's leading institutions</motion.div>
            <motion.ul variants={rise} className="m-0 grid list-none items-center gap-x-3 gap-y-6 p-0 sm:gap-x-10 sm:gap-y-10" style={{ gridTemplateColumns: `repeat(${Math.ceil(partners.length / 2)}, minmax(0, 1fr))` }}>
              {partners.map((p) => (
                <li key={p.id} className="flex h-8 items-center justify-center sm:h-12">
                  {p.logo_url ? <img src={p.logo_url} alt={p.name} className="max-h-full max-w-full object-contain transition duration-300 hover:scale-105" /> : <span className="text-center text-[11px] text-[#556070]">{p.name}</span>}
                </li>
              ))}
            </motion.ul>
          </Rise>
        </section>
      )}

      {/* SELECTED WORK — a moving showcase by category (see WorkReel) */}
      {(films.length > 0 || galleries.length > 0) && (
        <WorkReel films={films} galleries={galleries.map((g) => ({ id: g.id, title: g.title, link: g.external_url, cover: g.image_url }))} onPlay={(id) => setOpen(films.findIndex((f) => f.id === id))} />
      )}

      {/* QUOTE — logo-blue band */}
      <section className="bg-[#0C71B9] py-20 text-white sm:py-28">
        <Rise className="mx-auto max-w-[980px] px-5 text-center sm:px-8">
          <motion.p variants={rise} className="m-0 font-display text-[clamp(24px,3.2vw,42px)] italic leading-[1.3]">“{quote}”</motion.p>
          <motion.figure variants={rise} className="m-0 mt-9 flex flex-col items-center gap-3">
            {/* the founder's portrait (Site settings → CEO photo); shown on every screen size */}
            {(s.ceo_photo_url || settingsReady()) && <img src={s.ceo_photo_url || '/img/team/ceo.webp'} alt={s.ceo_name || 'Emmanuel Basil'} className="aspect-[4/5] w-24 rounded-xl object-cover object-top shadow-[0_18px_40px_-18px_rgba(0,0,0,0.55)] ring-1 ring-white/40 sm:w-28" />}
            <figcaption className="text-[12px] font-semibold uppercase tracking-[0.22em] text-white/85">{s.ceo_name || 'Emmanuel Basil'} · {s.ceo_title || 'Founder & CEO'}</figcaption>
          </motion.figure>
        </Rise>
      </section>


      {/* WORDS FROM OUR PARTNERS — editorial quotes */}
      {testimonials.length > 0 && (
        <section className="border-t border-[#E4E0D8] py-20 lg:py-24">
          <Rise className="mx-auto max-w-[1200px] px-5 sm:px-8">
            <motion.div variants={rise}>
              <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#0C71B9]">Testimonials</div>
              <h2 className="m-0 mt-3 leading-none text-[#072B4E]" style={{ ...display, fontSize: 'clamp(32px, 4vw, 52px)' }}>Words from our <em className="text-[#0C71B9]">partners</em></h2>
            </motion.div>
            <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-10">
              {testimonials.slice(0, 4).map((t) => (
                <motion.figure variants={rise} key={t.id} className="m-0 border-t-2 border-[#0C71B9] pt-5">
                  <blockquote className="m-0 text-[17px] leading-relaxed text-[#0E1726]" style={{ fontFamily: '"Newsreader", Georgia, serif' }}>“{t.quote}”</blockquote>
                  <figcaption className="mt-4 text-[12px] font-semibold uppercase tracking-[0.14em] text-[#556070]">{t.company}</figcaption>
                </motion.figure>
              ))}
            </div>
          </Rise>
        </section>
      )}

      {/* LET'S TELL YOUR STORY — the booking form (every "Book a session" link lands here) */}
      <section id="book" className="scroll-mt-20 bg-[#F6F3EE] py-20 sm:py-28">
        <Rise className="mx-auto max-w-[1200px] px-5 sm:px-8">
          <motion.h2 variants={rise} className="m-0 text-center leading-[1.02] text-[#072B4E]" style={{ ...display, fontSize: 'clamp(40px, 6vw, 92px)' }}>Let's tell your <em className="text-[#0C71B9]">story</em></motion.h2>
          <motion.div variants={rise} className="band-blue mt-12 overflow-hidden rounded-[10px] px-5 py-10 sm:px-12 sm:py-14 lg:px-16 lg:py-16"><BookingForm /></motion.div>
        </Rise>
      </section>

      <FilmViewer films={films} index={open} onIndex={setOpen} />
    </div>
  );
}

/** The player: grows out of the chosen tile (shared layout), slides between films, Esc / ← → work. */
function FilmViewer({ films, index, onIndex }: { films: Film[]; index: number | null; onIndex: (i: number | null) => void }) {
  const [dir, setDir] = useState(1);
  const f = index !== null ? films[index] : null;
  const go = (d: number) => { if (index === null) return; setDir(d); onIndex((index + d + films.length) % films.length); };
  useEffect(() => {
    if (index === null) return;
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onIndex(null); if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); };
    addEventListener('keydown', k);
    const prev = document.body.style.overflow; document.body.style.overflow = 'hidden';
    return () => { removeEventListener('keydown', k); document.body.style.overflow = prev; };
  });
  return (
    <AnimatePresence>
      {f && (
        <motion.div key="viewer" className="fixed inset-0 z-[90] flex items-center justify-center bg-[#031527] p-4 sm:p-10" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={(e) => e.target === e.currentTarget && onIndex(null)}>
          <button type="button" onClick={() => onIndex(null)} aria-label="Close" className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-transparent text-white sm:right-8 sm:top-8"><X size={20} /></button>
          <div className="w-full max-w-[1100px]">
            <AnimatePresence mode="popLayout" custom={dir} initial={false}>
              <motion.div key={f.id} custom={dir} initial={{ opacity: 0, x: dir * 80 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: dir * -80 }} transition={{ duration: 0.55, ease: EASE }}>
                <motion.div layoutId={`film-${f.id}`} className={`mx-auto overflow-hidden bg-black ${f.portrait ? 'h-[70vh] aspect-[9/16] [&>*]:h-full' : 'w-full'}`} transition={{ duration: 0.6, ease: EASE }}>
                  <VideoEmbed url={f.url} title={f.title} poster={f.poster} autoPlay aspect={f.portrait ? '9 / 16' : '16 / 9'} />
                </motion.div>
                <div className="mt-5 flex items-end justify-between gap-4 text-white">
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8CCBFA]">{f.category}</div>
                    <div className="mt-1 text-[18px] font-medium sm:text-[22px]">{f.title}</div>
                  </div>
                  {films.length > 1 && (
                    <div className="flex shrink-0 gap-2">
                      <button type="button" onClick={() => go(-1)} aria-label="Previous film" className="flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-transparent text-white transition hover:bg-white hover:text-[#072B4E]"><ChevronLeft size={18} /></button>
                      <button type="button" onClick={() => go(1)} aria-label="Next film" className="flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-transparent text-white transition hover:bg-white hover:text-[#072B4E]"><ChevronRight size={18} /></button>
                    </div>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}


type Piece = { id: string; title: string; category: string; poster: string; film?: Film; link?: string };
const DWELL = 6000;

/** Selected work as a moving showcase: category tabs (a gliding underline), a large stage that moves on
 *  by itself every few seconds — crossfade with a slow cinematic zoom and a progress line — pausing on
 *  hover, and the pieces below, which rearrange smoothly when the category changes. */
function WorkReel({ films, galleries, onPlay }: { films: Film[]; galleries: { id: string; title: string; link: string; cover: string }[]; onPlay: (id: string) => void }) {
  const all: Piece[] = useMemo(() => [
    ...films.map((f) => ({ id: f.id, title: f.title, category: f.category, poster: f.poster, film: f })),
    ...galleries.map((g) => ({ id: g.id, title: g.title, category: 'Photographs', poster: g.cover, link: g.link })),
  ], [films, galleries]);
  const cats = useMemo(() => ['All', ...Array.from(new Set(all.map((p) => p.category)))], [all]);
  const [cat, setCat] = useState('All');
  const list = cat === 'All' ? all : all.filter((p) => p.category === cat);
  const [i, setI] = useState(0);
  const [hold, setHold] = useState(false);
  const reduce = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cur = list[Math.min(i, list.length - 1)];
  useEffect(() => setI(0), [cat]);
  useEffect(() => {
    if (hold || reduce || list.length < 2) return;
    const t = setTimeout(() => setI((n) => (n + 1) % list.length), DWELL);
    return () => clearTimeout(t);
  }, [i, hold, reduce, list.length]);
  if (!cur) return null;
  const act = (p: Piece) => (p.film ? onPlay(p.id) : p.link && window.open(p.link, '_blank', 'noopener'));

  return (
    <section className="bg-[#072B4E] py-20 text-white lg:py-28">
      <Rise className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <motion.div variants={rise} className="mb-8 flex items-end justify-between gap-6">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8CCBFA]">Our work</div>
            <h2 className="m-0 mt-3 leading-none" style={{ ...display, fontSize: 'clamp(36px, 4.6vw, 64px)' }}>Selected <em className="text-[#8CCBFA]">work</em></h2>
          </div>
          <Link to="/our-work" className="hidden items-center gap-1.5 text-[13px] font-semibold uppercase tracking-[0.12em] text-[#8CCBFA] no-underline hover:text-white sm:inline-flex">All work <ArrowRight size={15} /></Link>
        </motion.div>

        {/* categories */}
        <motion.div variants={rise} role="tablist" aria-label="Category" className="scrollbar-none -mx-5 mb-8 flex gap-7 overflow-x-auto border-b border-white/15 px-5 sm:mx-0 sm:px-0">
          {cats.map((c) => (
            <button key={c} type="button" role="tab" aria-selected={cat === c} onClick={() => setCat(c)} className={`relative -mb-px shrink-0 whitespace-nowrap border-0 bg-transparent px-0 pb-3 text-[12px] font-semibold uppercase tracking-[0.14em] transition ${cat === c ? 'text-white' : 'text-white/55 hover:text-white'}`}>
              {c}
              {cat === c && <motion.span layoutId="reel-tab-line" className="absolute inset-x-0 bottom-0 h-[2px] bg-[#8CCBFA]" transition={{ duration: 0.45, ease: EASE }} />}
            </button>
          ))}
        </motion.div>

        {/* stage: moves from one piece to the next */}
        <motion.div variants={rise} onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)} className="relative aspect-[4/5] overflow-hidden bg-black sm:aspect-[21/9]">
          <AnimatePresence initial={false}>
            <motion.div key={cur.id} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.9, ease: 'easeInOut' }}>
              {cur.film
                ? <motion.div layoutId={`film-${cur.id}`} className="absolute inset-0"><StageImage src={cur.poster} reduce={reduce} /></motion.div>
                : <StageCover link={cur.link} cover={cur.poster} reduce={reduce} />}
              <span className="absolute inset-0 bg-gradient-to-t from-[#031527]/90 via-[#031527]/25 to-transparent" />
            </motion.div>
          </AnimatePresence>
          <div className="absolute inset-x-0 bottom-0 flex flex-col gap-4 p-5 sm:flex-row sm:items-end sm:justify-between sm:p-9">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={cur.id} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.6, ease: EASE }} className="min-w-0">
                <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8CCBFA]">{cur.category}</div>
                <div className="mt-2 line-clamp-3 max-w-[22ch] leading-[1.08]" style={{ ...display, fontSize: 'clamp(22px, 3.4vw, 48px)' }}>{cur.title}</div>
              </motion.div>
            </AnimatePresence>
            <button type="button" onClick={() => act(cur)} className="inline-flex h-11 shrink-0 items-center gap-2 self-start border-0 bg-white px-5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#072B4E] transition hover:bg-[#8CCBFA] sm:h-12 sm:self-auto sm:px-6 sm:text-[12px]">
              {cur.film ? <><Play size={15} /> Watch film</> : <>View photos <ArrowUpRight size={15} /></>}
            </button>
          </div>
          {/* progress to the next piece */}
          {list.length > 1 && (
            <span className="absolute inset-x-0 top-0 h-[3px] bg-white/10">
              <motion.span key={`${cur.id}-${hold}`} className="block h-full origin-left bg-[#8CCBFA]" initial={{ scaleX: 0 }} animate={{ scaleX: hold || reduce ? 0 : 1 }} transition={{ duration: hold || reduce ? 0 : DWELL / 1000, ease: 'linear' }} />
            </span>
          )}
        </motion.div>

        {/* the pieces: rearrange smoothly when the category changes; the one on stage is lit */}
        <motion.div layout className="mt-4 grid grid-cols-3 gap-2 sm:mt-5 sm:grid-cols-4 sm:gap-3 lg:grid-cols-6">
          <AnimatePresence mode="popLayout">
            {list.map((p, k) => (
              <motion.button layout key={p.id} type="button" onClick={() => setI(k)} aria-label={`Show ${p.title}`}
                initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.92 }} transition={{ duration: 0.45, ease: EASE }}
                className={`group relative block aspect-video overflow-hidden border-0 bg-[#031527] p-0 text-left transition ${k === i ? 'ring-2 ring-[#8CCBFA]' : 'opacity-60 hover:opacity-100'}`}>
                <TileImage piece={p} />
                <span className="absolute inset-x-0 bottom-0 truncate bg-gradient-to-t from-black/70 to-transparent px-2 pb-1.5 pt-4 text-[10.5px] font-medium text-white sm:text-[11.5px]">{p.title}</span>
              </motion.button>
            ))}
          </AnimatePresence>
        </motion.div>
      </Rise>
    </section>
  );
}

/** Stage picture with a slow cinematic zoom while it is on show. */
function StageImage({ src, reduce }: { src: string; reduce: boolean }) {
  return <motion.img src={src} alt="" className="h-full w-full object-cover" initial={{ scale: 1.08 }} animate={{ scale: reduce ? 1.08 : 1 }} transition={{ duration: DWELL / 1000 + 1, ease: 'linear' }} />;
}
function StageCover({ link, cover, reduce }: { link?: string; cover: string; reduce: boolean }) {
  const img = useCover(link, cover);
  return img ? <StageImage src={img} reduce={reduce} /> : <span className="block h-full w-full bg-[#0A3A66]" />;
}
function TileImage({ piece }: { piece: Piece }) {
  const img = useCover(piece.link, piece.poster);
  return img ? <img src={img} alt="" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" /> : <span className="block h-full w-full bg-[#0A3A66]" />;
}
