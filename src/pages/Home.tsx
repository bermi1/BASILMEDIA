import { useEffect, useRef, useState } from 'react';
import { Accent } from '@/components/Accent';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Briefcase, CalendarDays, Camera, ChevronLeft, ChevronRight, HeartPulse, Lightbulb, Mic, Radio, Sparkles, Star, Users, Video } from 'lucide-react';
import { settingsReady, useRows, useSettings } from '@/hooks/useData';
import { useSeo } from '@/hooks/useSeo';
import { useMeasuredShapes } from '@/lib/videoShape';
import { useI18n } from '@/lib/i18n';
import { useCover } from '@/lib/useCover';
import { parseVideo, videoLabel, videoOrientation, youtubeThumb, type Orientation } from '@/lib/video';
import { HeroSlides } from '@/components/HeroSlides';
import { gradient } from '@/components/Media';
import { VideoEmbed } from '@/components/VideoEmbed';
import { Reveal } from '@/components/Reveal';
import { BookingForm } from '@/components/BookingForm';
import { WorkShowcase } from '@/components/WorkShowcase';
import { WorkPlayer } from '@/components/WorkPlayer';
import { Play } from '@/components/icons';

const HERO_WORDS_SECONDS = 10;
const CEO_MESSAGE = 'We started Basil Media to make health information something people actually want to watch. Every film, photo and podcast we make is built with clinicians and told for the people it is meant to help. Thank you for trusting us with your stories — let us keep telling them, together.';
const STEPS: [string, string][] = [
  ['Brief', 'We listen and agree the plan and budget.'],
  ['Shoot', 'Our crew films and photographs on location or in studio.'],
  ['Edit', 'Edit, colour, sound and subtitles in EN / SW.'],
  ['Deliver', 'Files, gallery and reels on the agreed date.'],
];
const ICONS: Record<string, typeof Video> = { video: Video, camera: Camera, mic: Mic, radio: Radio, sparkles: Sparkles, briefcase: Briefcase, heart: HeartPulse, calendar: CalendarDays };
const PILLARS = [['Health', HeartPulse], ['Innovation', Lightbulb], ['Youth', Users]] as const;

function Head({ kicker, title, to, link }: { kicker: string; title: string; to?: string; link?: string }) {
  return (
    <Reveal className="mb-8 flex items-end justify-between gap-4 sm:mb-12">
      <div className="min-w-0"><div className="kicker">{kicker}</div><h2 className="h-section m-0 mt-3"><Accent>{title}</Accent></h2></div>
      {to && <Link to={to} className="link-quiet shrink-0 !text-[14px] sm:!text-[15px]">{link}<ArrowRight size={15} strokeWidth={1.6} /></Link>}
    </Reveal>
  );
}

export default function Home() {
  const s = useSettings();
  const { t } = useI18n();
  useSeo('Basil Media — Video, Photography, Podcasts & Live Streaming in Dar es Salaam', s.hero_subtitle);
  const { rows: allPartners } = useRows('partners');
  // one logo per partner, even if the same partner was saved twice
  const partners = allPartners.filter((p, i, a) => a.findIndex((q) => q.name.trim().toLowerCase() === p.name.trim().toLowerCase()) === i);
  const { rows: projects } = useRows('projects_public', { publishedOnly: true });
  const { rows: highlights } = useRows('highlights', { publishedOnly: true });
  const { rows: services } = useRows('services', { publishedOnly: true });
  const { rows: testimonials } = useRows('testimonials', { publishedOnly: true, columns: 'id,company,quote,rating,sort_order,published' });
  const photos = s.hero_images?.length ? s.hero_images : s.hero_image_url ? [s.hero_image_url] : [];
  // Work at a glance: the reels first, then featured projects. Uploaded files are measured so a
  // vertical film is laid out (and plays) vertically unless the CMS says otherwise.
  const measured = useMeasuredShapes([...highlights.map((h) => h.video_url), ...projects.map((p) => p.video_url)]);
  const shapeOf = (url: string, override?: string | null) => (override === 'portrait' || override === 'landscape' ? override : measured[url] ?? videoOrientation(url, override));
  const glance = [
    ...highlights.filter((h) => parseVideo(h.video_url).kind !== 'instagram').map((h) => ({ id: h.id, title: h.title, url: h.video_url, poster: h.thumbnail_url || youtubeThumb(h.video_url), sub: videoLabel(h.video_url) || 'Reel', cat: 'Reels', shape: shapeOf(h.video_url, h.orientation) })),
    ...projects.map((p) => {
      const photo = p.category === 'Photo Stories' || /pixieset\.com/i.test(p.external_url ?? '');
      return { id: p.id, title: p.title, url: photo ? '' : p.video_url, link: p.external_url, poster: p.image_url || youtubeThumb(p.video_url), sub: photo ? 'Photo gallery' : p.category, cat: p.category as string, shape: photo ? 'landscape' as const : shapeOf(p.video_url, p.orientation), desc: p.description, client: p.client };
    }),
  ]
    // nothing without a picture or a film: no empty placeholder boxes on the page
    .filter((g) => g.poster || parseVideo(g.url).kind === 'file');
  // Four simple buttons: Videos · Photos · Live stream · Podcasts (a button shows only when it has items).
  const kind = (g: { cat: string; title: string; link?: string; url: string }) =>
    g.cat === 'Photo Stories' || /pixieset\.com/i.test(g.link ?? '') ? 'Photos' : g.cat === 'Podcasts' ? 'Podcasts' : /\blive\b/i.test(g.title) ? 'Live stream' : 'Videos';
  const cats = ['Videos', 'Photos', 'Live stream', 'Podcasts'].filter((k) => glance.some((g) => kind(g) === k));
  const [catState, setCat] = useState('Videos');
  const [more, setMore] = useState(false);
  const [playing, setPlaying] = useState<number | null>(null);
  // Hero words show for the first seconds of the film (again each time it starts over), then the film plays clean.
  const [heroWords, setHeroWords] = useState(true);
  const cat = cats.includes(catState) ? catState : cats[0] ?? 'Videos';
  const shown = glance.filter((g) => kind(g) === cat);

  return (
    <>
      {/* HERO — the picture/video speaks; few words */}
      <section className="on-dark relative isolate flex h-[calc(60px+56.25vw)] items-end overflow-hidden bg-[#0B0D10] text-left text-white sm:h-auto sm:min-h-[86vh]">
        <div className="absolute inset-x-0 bottom-0 top-[60px] overflow-hidden sm:top-0"><HeroSlides images={photos} video={s.hero_video_url} onTime={(t) => setHeroWords(t < HERO_WORDS_SECONDS)} /></div>
        {/* a soft shade only along the bottom edge, under the words */}
        <div className={`absolute inset-x-0 bottom-0 h-1/2 transition-opacity duration-1000 ${heroWords ? 'opacity-100' : 'opacity-0'}`} style={{ background: 'linear-gradient(0deg, rgba(6,30,61,0.78) 0%, rgba(6,30,61,0.3) 45%, rgba(6,30,61,0) 100%)' }} />
        {/* Words over the film, small and at the bottom, for the first seconds only */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={heroWords ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }} transition={{ duration: heroWords ? 0.7 : 1, ease: [0.22, 1, 0.36, 1] }} aria-hidden={!heroWords} style={{ pointerEvents: heroWords ? undefined : 'none' }} className="container-bm relative flex flex-col items-start gap-2 pb-3 sm:flex-row sm:items-end sm:justify-between sm:gap-6 sm:pb-10">
          <h1 className="m-0 max-w-[30ch] text-[15px] font-normal leading-snug sm:text-[22px]">
            {settingsReady() && <>{s.tagline} <span className="text-glow">{s.tagline_highlight}</span></>}
          </h1>
          <div className="flex shrink-0 gap-2">
            <Link to="/#book" className="inline-flex h-8 items-center gap-1 rounded-full bg-white px-3.5 text-[12px] font-medium text-[#11141A] no-underline hover:bg-white/90 hover:text-[#11141A] sm:h-10 sm:px-5 sm:text-[14px]">{t('book')}<ArrowRight size={14} strokeWidth={1.8} /></Link>
            <Link to="/our-work" className="inline-flex h-8 items-center gap-1 rounded-full border border-white/40 px-3.5 text-[12px] font-medium text-white no-underline hover:bg-white/10 hover:text-white sm:h-10 sm:px-5 sm:text-[14px]">{t('viewWork')}</Link>
          </div>
        </motion.div>
      </section>

      {/* TRUSTED BY — every partner logo, small, in two fixed rows: nothing moves, nothing scattered */}
      {partners.length > 0 && (
        <section id="trusted" aria-label="Trusted by" className="border-b border-basil-line py-10 sm:py-14">
          <div className="kicker container-bm mb-6 text-center sm:mb-8">Trusted by</div>
          <div className="container-bm">
            <ul className="m-0 grid list-none items-center gap-x-3 gap-y-5 p-0 sm:gap-x-8 sm:gap-y-8" style={{ gridTemplateColumns: `repeat(${Math.ceil(partners.length / 2)}, minmax(0, 1fr))` }}>
              {partners.map((p, i) => (
                <li key={i} className="flex h-7 items-center justify-center sm:h-11">
                  <PartnerMark name={p.name} logo={p.logo_url} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* WHO WE ARE */}
      <section>
        <div className="container-bm section">
        <Reveal className="grid items-center gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-20">
          <div>
            <div className="kicker">Who we are</div>
            <h2 className="h-section m-0 mt-3 max-w-[20ch]"><Accent>{s.home_about_title}</Accent></h2>
            <p className="lede m-0 mt-5">{s.home_about_text}</p>
            <ul className="m-0 mt-7 flex list-none flex-wrap items-center gap-x-5 gap-y-2 p-0 text-[14px] text-basil-ink">
              {PILLARS.map(([label, Icon]) => <li key={label} className="flex items-center gap-2.5"><span className="icon-chip is-sm"><Icon size={16} strokeWidth={1.6} /></span>{label}</li>)}
            </ul>
            <Link to="/about" className="link-quiet mt-8">Our story <ArrowRight size={15} strokeWidth={1.6} /></Link>
          </div>
          {settingsReady() && s.about_image_url && (
            <figure className="m-0">
              <div className="frame zoom overflow-hidden"><img src={s.about_image_url} alt="Basil Media studio" className="block aspect-[4/3] w-full object-cover" /></div>
              <figcaption className="mt-3 text-[13px] text-basil-muted">Our studio · Upanga, Dar es Salaam</figcaption>
            </figure>
          )}
        </Reveal>
        </div>
      </section>

      {/* A WORD FROM OUR CEO — an open quote on the soft pale blue */}
      <section className="band-pale"><div className="container-bm section">
        <Reveal><figure className="mx-auto m-0 grid max-w-[960px] items-start gap-8 sm:grid-cols-[180px_1fr] sm:gap-16">
          {!settingsReady() ? <span className="aspect-[4/5] w-28 rounded-[4px] bg-basil-mist sm:w-full" /> : s.ceo_photo_url
            ? <img src={s.ceo_photo_url} alt={s.ceo_name} className="frame aspect-[4/5] w-28 object-cover object-top sm:w-full" />
            : <span className="flex aspect-[4/5] w-28 items-center justify-center rounded-[4px] bg-basil-mist sm:w-full"><img src="/logo.svg" alt="" className="h-12 w-12" /></span>}
          <div>
            <div className="kicker">A word from our CEO</div>
            <blockquote className={`m-0 mt-5 font-display text-[21px] !font-normal leading-[1.5] text-basil-ink sm:text-[26px] sm:leading-[1.45] ${more ? '' : 'line-clamp-6 sm:line-clamp-none'}`}>
              “{(s.ceo_message || CEO_MESSAGE).replace(/^“/, '').replace(/”[^”]*$/, (tail) => (s.ceo_name && tail.includes(s.ceo_name.split(' ')[0]) ? '' : tail)).replace(/”$/, '')}”
            </blockquote>
            {!more && <button type="button" onClick={() => setMore(true)} className="link-quiet mt-3 border-x-0 border-t-0 bg-transparent p-0 sm:hidden">Read more</button>}
            <figcaption className="mt-7 flex items-center gap-3 text-[15px] text-basil-muted"><span aria-hidden="true" className="rule-blue" /><span><b className="font-medium text-basil-ink">{s.ceo_name || 'Emmanuel Basil'}</b> · {s.ceo_title || 'Founder & CEO, Basil Media'}</span></figcaption>
          </div>
        </figure></Reveal>
      </div></section>

      {/* WORK AT A GLANCE — an interactive showcase on the deep-blue band */}
      {glance.length > 0 && (
        <section className="band-navy section">
          <div className="container-bm">
            <Head kicker="Our work at a glance" title="Stories we have told" to="/our-work" link="All work" />
            <div role="tablist" aria-label="Filter work" className="scrollbar-none -mx-5 mb-6 flex gap-7 overflow-x-auto px-5 sm:mx-0 sm:px-0">
              {cats.map((c) => (
                <button key={c} type="button" role="tab" aria-selected={cat === c} onClick={() => setCat(c)} className={`relative shrink-0 whitespace-nowrap border-0 bg-transparent px-0 pb-2 pt-0 text-[15px] transition-colors duration-200 ${cat === c ? 'text-basil-ink' : 'text-basil-muted hover:text-basil-ink'}`}>
                  {c}
                  {cat === c && <motion.span layoutId="home-work-tab" aria-hidden="true" className="absolute inset-x-0 bottom-0 h-px bg-[#8CCBFA]" transition={{ type: 'spring', stiffness: 420, damping: 36 }} />}
                </button>
              ))}
            </div>
            {/* Player on top; every video (or every photo gallery) in one row beneath it */}
            <WorkShowcase key={cat} items={shown} onOpen={setPlaying} />
            <WorkPlayer items={shown} index={playing} onIndex={setPlaying} onClose={() => setPlaying(null)} />
          </div>
        </section>
      )}

      {/* SERVICES — one sliding row of compact icon cards (no photos), on white */}
      <section>
        <div className="container-bm section">
          <Head kicker={t('services')} title={t('servicesTitle')} to="/services" link="All services" />
          <Reveal><ServiceCarousel services={services} /></Reveal>
        </div>
      </section>

      {/* HOW WE WORK — on the soft pale blue */}
      <section className="band-pale">
        <div className="container-bm py-16 sm:py-20">
          <Reveal className="mb-10 flex flex-wrap items-end justify-between gap-4 sm:mb-12">
            <div><div className="kicker">How we work</div><h3 className="m-0 mt-3 text-[26px] !font-normal leading-tight sm:text-[28px]">Four steps, <span className="text-glow">no surprises</span></h3></div>
            <Link to="/#book" className="btn-primary">{t('book')} <ArrowRight size={16} strokeWidth={1.8} /></Link>
          </Reveal>
          <Reveal delay={0.06}><Steps /></Reveal>
        </div>
      </section>

      {/* WORDS FROM OUR PARTNERS — compact on phones */}
      {testimonials.length > 0 && (
        <section className="container-bm section">
          <Head kicker="Testimonials" title={t('partnersWords')} />
          <Reveal className="snap-row !gap-6 sm:grid sm:grid-cols-2 sm:!gap-10 sm:overflow-visible lg:grid-cols-4">
            {testimonials.map((x) => (
              <figure key={x.id} className="m-0 flex w-[78vw] max-w-[320px] shrink-0 snap-start flex-col border-t-2 border-basil pt-5 sm:w-auto sm:max-w-none">
                <div className="flex gap-0.5 text-basil" aria-label={`${x.rating} out of 5 stars`}>{Array.from({ length: 5 }, (_, i) => <Star key={i} size={12} strokeWidth={1.5} fill={i < x.rating ? 'currentColor' : 'none'} />)}</div>
                <blockquote className="mx-0 mb-5 mt-4 line-clamp-5 font-display text-[18px] leading-[1.45] text-basil-ink">“{x.quote}”</blockquote>
                <figcaption className="mt-auto text-[13px] text-basil-muted">{x.company}</figcaption>
              </figure>
            ))}
          </Reveal>
        </section>
      )}

      {/* BOOKING — the confident logo-blue panel, set on white so it never touches the navy footer */}
      <section id="book" className="scroll-mt-16 pb-16 sm:pb-24"><div className="container-bm">
        <Reveal className="band-blue overflow-hidden rounded-[10px] px-5 py-10 sm:px-12 sm:py-14 lg:px-16 lg:py-16"><BookingForm /></Reveal>
      </div></section>
    </>
  );
}

/** Services as one row you can swipe (or move with the arrows). It stays still on its own — calm. */
function ServiceCarousel({ services }: { services: { id: string; slug: string; title: string; short: string; icon: string }[] }) {
  const row = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState(0); // 0..1 across the row
  const step = (d: number) => {
    const el = row.current;
    if (!el) return;
    const card = (el.firstElementChild as HTMLElement | null)?.offsetWidth ?? 240;
    const end = el.scrollWidth - el.clientWidth;
    const next = d > 0 && el.scrollLeft >= end - 4 ? 0 : d < 0 && el.scrollLeft <= 4 ? end : el.scrollLeft + d * (card + 12);
    el.scrollTo({ left: next, behavior: 'smooth' });
  };
  return (
    <div>
      <div ref={row} onScroll={(e) => { const el = e.currentTarget; setPos(el.scrollLeft / Math.max(1, el.scrollWidth - el.clientWidth)); }}
        className="scrollbar-none -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-5 px-5 pb-6 pt-2 sm:-mx-2 sm:scroll-px-2 sm:px-2">
        {services.map((x) => {
          const Icon = ICONS[x.icon] ?? Video;
          return (
            <Link key={x.id} to={`/services#${x.slug}`} className="glow-card group flex w-[76vw] max-w-[300px] shrink-0 snap-start flex-col rounded-[8px] border border-basil-line bg-white p-6 text-basil-ink no-underline hover:text-basil-ink sm:w-[282px]">
              <span className="icon-chip"><Icon size={20} strokeWidth={1.5} /></span>
              <b className="mt-7 block font-display text-[22px] leading-tight">{x.title}</b>
              <span className="mt-2 line-clamp-2 block text-[14.5px] leading-relaxed text-basil-muted">{x.short}</span>
              <span className="mt-5 inline-flex items-center gap-1.5 text-[14px] text-basil-ink transition group-hover:text-basil">Learn more <ArrowRight size={14} strokeWidth={1.6} className="transition group-hover:translate-x-0.5" /></span>
            </Link>
          );
        })}
      </div>
      <div className="mt-6 flex items-center gap-4">
        <span className="relative h-px flex-1 bg-basil-edge">
           <span className="absolute -top-px left-0 h-[3px] w-1/4 rounded-full bg-basil transition-[left] duration-300" style={{ left: `${pos * 75}%` }} />
        </span>
        <button type="button" onClick={() => step(-1)} aria-label="Previous services" className="flex h-10 w-10 items-center justify-center rounded-full border border-basil-edge bg-transparent text-basil-ink transition hover:border-basil hover:bg-basil hover:text-white"><ChevronLeft size={16} strokeWidth={1.6} /></button>
        <button type="button" onClick={() => step(1)} aria-label="More services" className="flex h-10 w-10 items-center justify-center rounded-full border border-basil-edge bg-transparent text-basil-ink transition hover:border-basil hover:bg-basil hover:text-white"><ChevronRight size={16} strokeWidth={1.6} /></button>
      </div>
    </div>
  );
}

/** How we work: the four steps, numbered in the logo blue. */
function Steps() {
  return (
    <ol className="m-0 grid list-none grid-cols-1 gap-6 p-0 sm:grid-cols-4 sm:gap-10">
      {STEPS.map(([title, line], i) => (
        <li key={title} className="flex gap-5 border-t border-basil-edge pt-5 sm:block">
          <span className="font-display text-[26px] italic leading-none text-basil">0{i + 1}</span>
          <span className="block min-w-0 sm:mt-5"><b className="block text-[16px] font-medium text-basil-ink">{title}</b><span className="mt-1.5 block text-[15px] leading-relaxed text-basil-muted">{line}</span></span>
        </li>
      ))}
    </ol>
  );
}

/** Partner logo, or the name as a badge if there is no logo or it fails to load (never a broken image). */
function PartnerMark({ name, logo }: { name: string; logo: string }) {
  const [failed, setFailed] = useState(false);
  return logo && !failed
    ? <img src={logo} alt={name} onError={() => setFailed(true)} className="max-h-full max-w-full object-contain opacity-80 transition duration-300 hover:opacity-100" />
    : <span className="truncate text-center text-[10px] font-medium text-basil-muted sm:text-[13px]">{name}</span>;
}

export type GlanceItem = { id: string; title: string; url: string; link?: string; poster: string; sub: string; shape: Orientation; desc?: string; client?: string };
export function JustifiedRows({ items, keepAll = false, onOpen }: { items: GlanceItem[]; keepAll?: boolean; onOpen?: (i: number) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.floor(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const gap = w < 640 ? 12 : 16;
  const target = w < 640 ? 250 : w < 1024 ? 240 : 280;
  const ar = (g: GlanceItem) => (g.shape === 'portrait' ? 9 / 16 : 16 / 9);
  const rows: GlanceItem[][] = [];
  let row: GlanceItem[] = [];
  for (const g of items) {
    row.push(g);
    const natural = row.reduce((a, x) => a + ar(x), 0) * target + gap * (row.length - 1);
    if (natural >= w) (rows.push(row), (row = []));
  }
  // A short leftover row would either stretch huge or leave a gap — keep it only if it is the only row.
  if (row.length && (!rows.length || row.reduce((a, x) => a + ar(x), 0) * target + gap * (row.length - 1) >= w * 0.75)) rows.push(row);
  // keepAll: never drop work — a short last row is shown at its natural height, centred.
  const leftover = keepAll && row.length && rows[rows.length - 1] !== row ? row : null;
  if (leftover) rows.push(leftover);
  return (
    <div ref={ref} className="flex flex-col" style={{ gap }}>
      {w > 0 && rows.map((r, ri) => {
        const sum = r.reduce((a, x) => a + ar(x), 0);
        const h = r === leftover ? Math.min(target, (w - gap * (r.length - 1)) / sum) : Math.min((w - gap * (r.length - 1)) / sum, target * 1.6);
        return (
          <div key={ri} className="flex justify-center" style={{ gap, height: h }}>
            {r.map((g, i) => <div key={g.id} style={{ width: ar(g) * h, height: h }}><GlanceCard {...g} index={ri * 4 + i} onOpen={onOpen && (() => onOpen(items.indexOf(g)))} /></div>)}
          </div>
        );
      })}
    </div>
  );
}

export function GlanceCard({ title, url, link, poster: saved, sub, index, shape, onOpen }: { title: string; url: string; link?: string; poster: string; sub: string; index: number; shape: Orientation; onOpen?: () => void }) {
  const [on, setOn] = useState(false);
  const poster = useCover(link, saved);
  const aspect = shape === 'portrait' ? '9 / 16' : '16 / 9';
  return (
    <div className="h-full w-full">
      {on && url ? (
        <div className="h-full overflow-hidden rounded-[4px] [&>div]:h-full"><VideoEmbed url={url} title={title} autoPlay aspect={aspect} /></div>
      ) : (
        <button type="button" onClick={() => (onOpen ? onOpen() : url ? setOn(true) : link && window.open(link, '_blank', 'noopener'))} aria-label={url ? `Play ${title}` : `Open the ${title} gallery`} title={title} className="group relative block h-full w-full overflow-hidden rounded-[6px] border-0 p-0 transition-shadow duration-500 hover:shadow-[0_18px_40px_-22px_rgba(10,47,92,0.55)]" style={{ background: gradient(index) }}>
          {poster && <img src={poster} alt="" className="zoom-img absolute inset-0 h-full w-full object-cover object-top" />}
          {!poster && link && <span aria-hidden="true" className="absolute inset-0 flex flex-col items-center justify-center gap-1 text-white/85"><Camera size={26} /><span className="text-[10px] font-bold uppercase tracking-[0.18em]">Photo gallery</span></span>}
          {/* minimal overlay: a thin fade at the very bottom, a small play icon in the corner */}
          <span className="absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-black/60 to-transparent" />
          {url && <span className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/40 text-white transition group-hover:bg-white group-hover:text-[#11141A]"><Play size={11} /></span>}
          <span className="absolute inset-x-2.5 bottom-2 truncate text-left text-[11px] font-medium leading-tight text-white/90 sm:text-[12px]">
            {sub && shape === 'landscape' && <span className="mr-1 text-white/65">{sub} ·</span>}{title}
          </span>
        </button>
      )}
    </div>
  );
}
