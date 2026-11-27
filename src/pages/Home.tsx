import { useEffect, useRef, useState } from 'react';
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

function Head({ kicker, title, to, link, dark }: { kicker: string; title: string; to?: string; link?: string; dark?: boolean }) {
  return (
    <Reveal className="mb-8 flex items-end justify-between gap-4 sm:mb-12">
      <div className="min-w-0"><div className={`kicker ${dark ? '!text-white/60' : ''}`}>{kicker}</div><h2 className={`h-section m-0 mt-3 ${dark ? 'text-white' : ''}`}>{title}</h2></div>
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
        <div className={`absolute inset-x-0 bottom-0 top-[60px] hidden transition-opacity duration-1000 sm:top-0 sm:block ${heroWords ? 'opacity-100' : 'opacity-0'}`} style={{ background: 'linear-gradient(0deg, rgba(8,9,11,0.72) 0%, rgba(8,9,11,0.2) 50%, rgba(8,9,11,0) 72%), linear-gradient(180deg, rgba(8,9,11,0.35) 0%, rgba(8,9,11,0) 22%)' }} />
        <motion.div initial={{ opacity: 0, y: 20 }} animate={heroWords ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }} transition={{ duration: heroWords ? 0.7 : 1, ease: [0.22, 1, 0.36, 1] }} aria-hidden={!heroWords} style={{ pointerEvents: heroWords ? undefined : 'none' }} className="container-bm relative hidden flex-col items-start pb-16 pt-28 sm:flex lg:pb-24">
          <h1 className="m-0 max-w-[15ch] text-[clamp(44px,5vw,72px)] leading-[1.02]">
            {settingsReady() && <>{s.tagline} <span className="text-glow">{s.tagline_highlight}</span></>}
          </h1>
          {s.hero_subtitle && <p className="m-0 mt-5 max-w-[46ch] text-[17px] leading-relaxed text-white/80">{s.hero_subtitle}</p>}
          <div className="mt-9 flex flex-wrap gap-3">
            <Link to="/#book" className="btn-white">{t('book')}<ArrowRight size={16} strokeWidth={1.8} /></Link>
            <Link to="/our-work" className="btn-ghost"><Play size={14} color="#FFFFFF" />{t('viewWork')}</Link>
          </div>
        </motion.div>
      </section>

      {/* Phones: the film plays clean above; the words sit in white space beneath it */}
      <section className="container-bm pb-12 pt-8 sm:hidden">
        <h1 className="m-0 text-[36px] leading-[1.06] text-basil-ink">
          {settingsReady() && <>{s.tagline} <span className="text-glow">{s.tagline_highlight}</span></>}
        </h1>
        {s.hero_subtitle && <p className="m-0 mt-4 text-[16px] leading-relaxed text-basil-muted">{s.hero_subtitle}</p>}
        <div className="mt-7 flex flex-wrap gap-2.5">
          <Link to="/#book" className="btn-primary">{t('book')}<ArrowRight size={16} strokeWidth={1.8} /></Link>
          <Link to="/our-work" className="btn-outline">{t('viewWork')}</Link>
        </div>
      </section>

      {/* TRUSTED BY — partner logos, still and centred, no boxes (a white strip in dark mode too, so logos keep their colours) */}
      {partners.length > 0 && (
        <section id="trusted" aria-label="Trusted by" className="border-b border-basil-line py-12 sm:py-16">
          <div className="kicker container-bm mb-8 text-center sm:mb-10">Trusted by</div>
          <div className="container-bm">
            <ul className="m-0 flex list-none flex-wrap items-center justify-center gap-x-10 gap-y-8 p-0 sm:gap-x-16">
              {partners.map((p, i) => (
                <li key={i} className="flex h-10 shrink-0 items-center sm:h-12">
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
            <h2 className="h-section m-0 mt-3 max-w-[20ch]">{s.home_about_title}</h2>
            <p className="lede m-0 mt-5">{s.home_about_text}</p>
            <ul className="m-0 mt-7 flex list-none flex-wrap items-center gap-x-5 gap-y-2 p-0 text-[14px] text-basil-ink">
              {PILLARS.map(([label, Icon]) => <li key={label} className="flex items-center gap-2"><Icon size={16} strokeWidth={1.5} className="text-basil-muted" />{label}</li>)}
            </ul>
            <Link to="/about" className="link-quiet mt-8">Our story <ArrowRight size={15} strokeWidth={1.6} /></Link>
          </div>
          {settingsReady() && s.about_image_url && (
            <figure className="m-0">
              <img src={s.about_image_url} alt="Basil Media studio" className="aspect-[4/3] w-full rounded-[4px] object-cover" />
              <figcaption className="mt-3 text-[13px] text-basil-muted">Our studio · Upanga, Dar es Salaam</figcaption>
            </figure>
          )}
        </Reveal>
        </div>
      </section>

      {/* A WORD FROM OUR CEO — an open quote on white, no box */}
      <section className="container-bm section border-t border-basil-line">
        <figure className="mx-auto m-0 grid max-w-[960px] items-start gap-8 sm:grid-cols-[180px_1fr] sm:gap-16">
          {!settingsReady() ? <span className="aspect-[4/5] w-28 rounded-[4px] bg-basil-mist sm:w-full" /> : s.ceo_photo_url
            ? <img src={s.ceo_photo_url} alt={s.ceo_name} className="aspect-[4/5] w-28 rounded-[4px] object-cover object-top sm:w-full" />
            : <span className="flex aspect-[4/5] w-28 items-center justify-center rounded-[4px] bg-basil-mist sm:w-full"><img src="/logo.svg" alt="" className="h-12 w-12" /></span>}
          <div>
            <div className="kicker">A word from our CEO</div>
            <blockquote className={`m-0 mt-5 font-display text-[21px] !font-normal leading-[1.5] text-basil-ink sm:text-[26px] sm:leading-[1.45] ${more ? '' : 'line-clamp-6 sm:line-clamp-none'}`}>
              “{(s.ceo_message || CEO_MESSAGE).replace(/^“/, '').replace(/”[^”]*$/, (tail) => (s.ceo_name && tail.includes(s.ceo_name.split(' ')[0]) ? '' : tail)).replace(/”$/, '')}”
            </blockquote>
            {!more && <button type="button" onClick={() => setMore(true)} className="link-quiet mt-3 border-x-0 border-t-0 bg-transparent p-0 sm:hidden">Read more</button>}
            <figcaption className="mt-7 text-[15px] text-basil-muted"><b className="font-medium text-basil-ink">{s.ceo_name || 'Emmanuel Basil'}</b> · {s.ceo_title || 'Founder & CEO, Basil Media'}</figcaption>
          </div>
        </figure>
      </section>

      {/* WORK AT A GLANCE — an interactive showcase */}
      {glance.length > 0 && (
        <section className="section border-t border-basil-line">
          <div className="container-bm">
            <Head kicker="Our work at a glance" title="Stories we have told" to="/our-work" link="All work" />
            <div role="tablist" aria-label="Filter work" className="scrollbar-none -mx-5 mb-6 flex gap-7 overflow-x-auto px-5 sm:mx-0 sm:px-0">
              {cats.map((c) => (
                <button key={c} type="button" role="tab" aria-selected={cat === c} onClick={() => setCat(c)} className={`shrink-0 whitespace-nowrap border-x-0 border-t-0 border-b bg-transparent px-0 pb-2 pt-0 text-[15px] transition ${cat === c ? 'border-basil-ink text-basil-ink' : 'border-transparent text-basil-muted hover:text-basil-ink'}`}>{c}</button>
              ))}
            </div>
            {/* Player on top; every video (or every photo gallery) in one row beneath it */}
            <WorkShowcase key={cat} items={shown} onOpen={setPlaying} />
            <WorkPlayer items={shown} index={playing} onIndex={setPlaying} onClose={() => setPlaying(null)} />
          </div>
        </section>
      )}

      {/* SERVICES — one sliding row of compact icon cards (no photos), then how we work */}
      <section className="border-t border-basil-line bg-basil-mist">
        <div className="container-bm section">
          <Head kicker={t('services')} title={t('servicesTitle')} to="/services" link="All services" />
          <ServiceCarousel services={services} />
          {/* How we work */}
          <div className="mt-16 border-t border-basil-line pt-10 sm:mt-20 sm:pt-12">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div><div className="kicker">How we work</div><h3 className="m-0 mt-3 text-[26px] !font-normal leading-tight sm:text-[30px]">Four steps, no surprises</h3></div>
              <Link to="/#book" className="btn-primary">{t('book')} <ArrowRight size={16} strokeWidth={1.8} /></Link>
            </div>
            <Steps />
          </div>
        </div>
      </section>

      {/* WORDS FROM OUR PARTNERS — compact on phones */}
      {testimonials.length > 0 && (
        <section className="container-bm section">
          <Head kicker="Testimonials" title={t('partnersWords')} />
          <div className="snap-row !gap-6 sm:grid sm:grid-cols-2 sm:!gap-10 sm:overflow-visible lg:grid-cols-4">
            {testimonials.map((x) => (
              <figure key={x.id} className="m-0 flex w-[78vw] max-w-[320px] shrink-0 snap-start flex-col border-t border-basil-ink/80 pt-5 sm:w-auto sm:max-w-none">
                <div className="flex gap-0.5 text-basil-muted/70" aria-label={`${x.rating} out of 5 stars`}>{Array.from({ length: 5 }, (_, i) => <Star key={i} size={12} strokeWidth={1.5} fill={i < x.rating ? 'currentColor' : 'none'} />)}</div>
                <blockquote className="mx-0 mb-5 mt-4 line-clamp-5 font-display text-[18px] leading-[1.45] text-basil-ink">“{x.quote}”</blockquote>
                <figcaption className="mt-auto text-[13px] text-basil-muted">{x.company}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      <section id="book" className="section scroll-mt-16 border-t border-basil-line bg-basil-mist"><div className="container-bm">
        <Reveal><BookingForm /></Reveal>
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
        className="scrollbar-none -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-5 px-5 py-1 sm:mx-0 sm:scroll-px-0 sm:px-0">
        {services.map((x) => {
          const Icon = ICONS[x.icon] ?? Video;
          return (
            <Link key={x.id} to={`/services#${x.slug}`} className="glow-card group flex w-[76vw] max-w-[300px] shrink-0 snap-start flex-col rounded-[6px] border border-basil-line bg-white p-6 text-basil-ink no-underline hover:text-basil-ink sm:w-[282px]">
              <Icon size={22} strokeWidth={1.4} className="text-basil-ink" />
              <b className="mt-8 block font-display text-[22px] leading-tight">{x.title}</b>
              <span className="mt-2 line-clamp-2 block text-[14.5px] leading-relaxed text-basil-muted">{x.short}</span>
              <span className="mt-5 inline-flex items-center gap-1.5 text-[14px] text-basil-ink transition group-hover:text-basil">Learn more <ArrowRight size={14} strokeWidth={1.6} className="transition group-hover:translate-x-0.5" /></span>
            </Link>
          );
        })}
      </div>
      <div className="mt-6 flex items-center gap-4">
        <span className="relative h-px flex-1 bg-basil-edge">
          <span className="absolute -top-px left-0 h-[3px] w-1/4 bg-basil-ink transition-[left] duration-300" style={{ left: `${pos * 75}%` }} />
        </span>
        <button type="button" onClick={() => step(-1)} aria-label="Previous services" className="flex h-10 w-10 items-center justify-center rounded-full border border-basil-edge bg-transparent text-basil-ink transition hover:border-basil-ink"><ChevronLeft size={16} strokeWidth={1.6} /></button>
        <button type="button" onClick={() => step(1)} aria-label="More services" className="flex h-10 w-10 items-center justify-center rounded-full border border-basil-edge bg-transparent text-basil-ink transition hover:border-basil-ink"><ChevronRight size={16} strokeWidth={1.6} /></button>
      </div>
    </div>
  );
}

/** How we work: the four steps light up one after another; point at (or tap) a step to hold it. */
function Steps() {
  return (
    <ol className="m-0 grid list-none grid-cols-1 gap-6 p-0 sm:grid-cols-4 sm:gap-10">
      {STEPS.map(([title, line], i) => (
        <li key={title} className="flex gap-5 sm:block">
          <span className="font-display text-[22px] leading-none text-basil-muted">0{i + 1}</span>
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
    ? <img src={logo} alt={name} onError={() => setFailed(true)} className="h-9 max-w-[140px] object-contain transition duration-300 sm:h-11 md:opacity-60 md:grayscale md:hover:opacity-100 md:hover:grayscale-0" />
    : <span className="whitespace-nowrap font-display text-[16px] text-basil-ink sm:text-[17px]">{name}</span>;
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
        <button type="button" onClick={() => (onOpen ? onOpen() : url ? setOn(true) : link && window.open(link, '_blank', 'noopener'))} aria-label={url ? `Play ${title}` : `Open the ${title} gallery`} title={title} className="group relative block h-full w-full overflow-hidden rounded-[4px] border-0 p-0 transition duration-300 hover:opacity-90" style={{ background: gradient(index) }}>
          {poster && <img src={poster} alt="" className="absolute inset-0 h-full w-full object-cover object-top" />}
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
