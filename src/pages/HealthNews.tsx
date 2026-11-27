import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Briefcase } from 'lucide-react';
import { Check } from 'lucide-react';
import { useRows } from '@/hooks/useData';
import { supabase } from '@/lib/supabase';
import { LiveHealthFeed } from '@/components/LiveHealthFeed';
import { UpcomingHealthEvents } from '@/components/UpcomingHealthEvents';
import { useSeo } from '@/hooks/useSeo';
import { fmtDate } from '@/lib/format';
import { Media } from '@/components/Media';
import { Reveal } from '@/components/Reveal';
import { SubscribeForm } from '@/components/SubscribeForm';

const DESKS = [
  { key: 'health', label: 'Health', title: 'Live health news' },
  { key: 'youth', label: 'Youth & Opportunities', title: 'Opportunities for young people' },
  { key: 'innovation', label: 'Innovation', title: 'Innovation & startups' },
  { key: 'business', label: 'Capital & Business', title: 'Capital & business' },
  { key: 'banking', label: 'Banking for Youth', title: 'Banking & money' },
] as const;
type DeskKey = (typeof DESKS)[number]['key'];

export default function HealthNews() {
  useSeo('Basil Brief — News', 'Health, youth opportunities, innovation, capital & business and banking news, collected live from verified newsrooms.');
  const { rows: stories } = useRows('news_stories', { publishedOnly: true });
  const { rows: opps } = useRows('opportunities', { publishedOnly: true });
  const [desk, setDesk] = useState<DeskKey>('health');
  const cur = DESKS.find((d) => d.key === desk)!;
  const [tag] = useState('All');
  const [oppKind, setOppKind] = useState('All');
  const filtered = stories.filter((s) => tag === 'All' || s.tag === tag);
  const featured = filtered.find((s) => s.featured) ?? filtered[0];
  const rest = filtered.filter((s) => s !== featured);
  const oppList = opps.filter((o) => oppKind === 'All' || o.kind === oppKind);

  return (
    <>
      <section>
        <div className="band-navy"><motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }} className="container-bm flex flex-wrap items-end gap-8 pb-12 pt-[104px] sm:gap-12 sm:pb-16 sm:pt-[160px]">
          <div className="min-w-0 flex-[1_1_520px]">
            <div className="kicker">Basil Brief · Live from verified newsrooms</div>
            <h1 className="mb-0 mt-4 max-w-[15ch] text-[clamp(30px,3.8vw,50px)] leading-[1.02]">News that moves <span className="text-glow">Tanzania forward.</span></h1>
            <p className="lede m-0 mt-5 sm:mt-6">Collected automatically through the day from trusted newsrooms: only recent stories, only with their own photo, always credited and linked to the original.</p>
            <div className="mt-8"><Link to="/subscribe" className="btn-white">Subscribe free</Link></div>
          </div>
          <NewsStats />
        </motion.div></div>
        <div className="container-bm">
          <div role="tablist" aria-label="News desks" className="scrollbar-none -mx-5 flex gap-7 overflow-x-auto border-b border-basil-line px-5 pt-6 sm:mx-0 sm:gap-9 sm:px-0 sm:pt-8">
            {DESKS.map((d) => (
              <button key={d.key} type="button" role="tab" aria-selected={desk === d.key} onClick={() => setDesk(d.key)} className={`relative shrink-0 whitespace-nowrap border-0 bg-transparent px-0 pb-3 pt-0 text-[15px] transition-colors duration-200 ${desk === d.key ? 'font-medium text-basil' : 'text-basil-muted hover:text-basil-ink'}`}>
                {d.label}
                {desk === d.key && <motion.span layoutId="desk-tab" aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-basil" transition={{ type: 'spring', stiffness: 420, damping: 36 }} />}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="container-bm pb-16 pt-4 sm:pb-24 sm:pt-6">
        <div className="min-w-0">
          <LiveHealthFeed key={desk} desk={desk} title={cur.title} />
          {desk === 'health' && <div className="mt-10 sm:mt-14"><UpcomingHealthEvents /></div>}
          {stories.length > 0 && <h2 className="h-section m-0 mb-8 mt-16 sm:mt-24">From Basil <span className="text-glow">Media</span></h2>}
          {featured && (
            <Reveal>
              <Link to={`/health-news/${featured.id}`} className="lift zoom group mb-7 grid overflow-hidden rounded-[8px] border border-basil-line bg-white text-basil-ink no-underline hover:text-basil-ink sm:mb-10 md:grid-cols-2">
                <Media src={featured.image_url} index={0} overlay={false} className="min-h-[170px] sm:min-h-[240px]" />
                <div className="flex flex-col gap-2.5 p-4 sm:gap-3 sm:p-8">
                  <div className="kicker">Featured · {featured.tag}</div>
                  <h2 className="m-0 text-[24px] leading-tight sm:text-[28px]">{featured.title}</h2>
                  <p className="m-0 text-basil-muted">{featured.dek}</p>
                  <div className="mt-auto flex justify-between text-sm text-basil-muted"><span>{fmtDate(featured.published_at)} · {featured.read_minutes} min read</span><span className="text-basil">Read the brief →</span></div>
                </div>
              </Link>
            </Reveal>
          )}
          <div className={`mb-4 flex items-baseline justify-between ${stories.length ? "" : "hidden"}`}><h3 className="m-0 text-[24px]">{tag === 'All' ? 'Latest stories' : tag}</h3><span className="text-[13px] text-basil-muted">{rest.length} stories</span></div>
          <div className="grid gap-2.5 sm:grid-cols-2 sm:gap-4">
            {rest.map((s, i) => (
              <Reveal key={s.id} delay={i * 0.04}>
                <Link to={`/health-news/${s.id}`} className="lift zoom group flex h-full overflow-hidden rounded-[8px] border border-basil-line bg-white text-basil-ink no-underline hover:text-basil-ink sm:flex-col">
                  <Media src={s.image_url} index={i + 1} overlay={false} className="w-[104px] shrink-0 sm:h-40 sm:w-auto" />
                  <div className="flex min-w-0 flex-1 flex-col gap-1 p-3 sm:gap-2 sm:p-5">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-basil">{s.tag}</span>
                    <h3 className="m-0 line-clamp-3 text-[18px] leading-snug sm:text-[21px]">{s.title}</h3>
                    <div className="mt-auto flex justify-between text-[12px] text-basil-muted sm:text-[13px]"><span>{fmtDate(s.published_at)}</span><span>{s.read_minutes} min</span></div>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
          {stories.length > 0 && !rest.length && !featured && <p className="text-basil-muted">No stories in this topic yet.</p>}


          {opps.length > 0 && (desk === 'youth' || desk === 'business') && (
          <section aria-labelledby="opp-h" className="mt-12 border-t border-basil-line pt-10 sm:mt-16 sm:pt-12">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div><div className="kicker">OPPORTUNITIES BOARD</div><h2 id="opp-h" className="h-section m-0 mt-3">Jobs, fellowships &amp; <span className="text-glow">calls for abstracts</span></h2></div>
              <div role="group" aria-label="Opportunity type" className="scrollbar-none -mx-1 flex gap-1.5 overflow-x-auto px-1 sm:flex-wrap">
                {['All', 'Job', 'Fellowship', 'Scholarship', 'Call for abstracts'].map((k) => (
                  <button key={k} type="button" aria-pressed={oppKind === k} onClick={() => setOppKind(k)} className={`min-h-[40px] shrink-0 rounded-full px-3.5 text-sm font-semibold ${oppKind === k ? 'chip is-on' : 'chip'}`}>{k}</button>
                ))}
              </div>
            </div>
            <div className="flex flex-col border-b border-basil-line">
              {oppList.map((o) => (
                <div key={o.id} className="flex flex-wrap items-center gap-4 border-t border-basil-line py-5">
                  <span className="icon-chip is-sm"><Briefcase size={16} strokeWidth={1.6} /></span>
                  <div className="min-w-0 flex-[1_1_220px]"><div className="font-display text-[20px]">{o.title}</div><div className="text-sm text-basil-muted">{o.org} · {o.location}</div></div>
                  <span className="text-[13px] text-basil-ink">{o.kind}</span>
                  <span className="text-sm text-basil-muted">Closes {fmtDate(o.closes_on)}</span>
                  {o.link && <a href={o.link} target="_blank" rel="noreferrer" className="btn-outline h-10 min-h-0 px-4 text-sm">Apply</a>}
                </div>
              ))}
              {!oppList.length && <p className="m-0 text-basil-muted">Nothing open right now in this category.</p>}
            </div>
          </section>
          )}
        </div>

      </div>

    </>
  );
}

export function SubscribeSection({ source = 'health-news', standalone }: { source?: string; standalone?: boolean }) {
  return (
    <section id="subscribe" className="band-pale scroll-mt-24">
      <div className={`container-bm grid items-start gap-10 pb-16 sm:pb-24 lg:grid-cols-[1fr_1.2fr] lg:gap-20 ${standalone ? 'pt-[112px] sm:pt-[168px]' : 'pt-16 sm:pt-24'}`}>
        <div>
          <div className="kicker">Subscribe · Jiunge</div>
          {standalone
            ? <h1 className="mb-0 mt-4 max-w-[14ch] text-[clamp(28px,3.4vw,44px)] leading-[1.03]">Health news and events, <span className="text-glow">on your phone.</span></h1>
            : <h2 className="h-section m-0 mt-3 max-w-[16ch]">Health news and events, <span className="text-glow">on your phone.</span></h2>}
          <p className="lede m-0 mt-5">The week's health news from Tanzania, Africa and the world, upcoming health events, and urgent alerts when they matter.</p>
          <ul className="m-0 mt-8 hidden list-none flex-col gap-3 p-0 text-[15px] sm:flex">
            {['Free for health workers', 'Stop anytime — reply STOP', 'Your data stays in line with the PDPA 2022'].map((x) => (
              <li key={x} className="flex items-center gap-3"><span className="icon-chip is-sm"><Check size={15} strokeWidth={2} /></span>{x}</li>
            ))}
          </ul>
        </div>
        <SubscribeForm source={source} />
      </div>
    </section>
  );
}

/** Live figures about the news feed, straight from the database. */
function NewsStats() {
  const [st, setSt] = useState<{ stories: number; critical: number; sources: number; tz: number; updated: string } | null>(null);
  useEffect(() => {
    const since = new Date(Date.now() - 48 * 36e5).toISOString();
    const head = { count: 'exact' as const, head: true };
    Promise.all([
      supabase.from('health_feed_items').select('id', head).gte('published_at', since).neq('image_url', ''),
      supabase.from('health_feed_items').select('id', head).gte('published_at', since).neq('image_url', '').eq('critical', true),
      supabase.from('health_feed_items').select('id', head).gte('published_at', since).neq('image_url', '').eq('zone', 'tanzania'),
      supabase.from('news_sources').select('id', head).eq('enabled', true),
      supabase.from('news_sources').select('last_fetched_at').eq('enabled', true).order('last_fetched_at', { ascending: false, nullsFirst: false }).limit(1),
    ]).then(([a, c, t, src, last]) => setSt({ stories: a.count ?? 0, critical: c.count ?? 0, tz: t.count ?? 0, sources: src.count ?? 0, updated: (last.data?.[0] as { last_fetched_at?: string } | undefined)?.last_fetched_at ?? '' }));
  }, []);
  const ago = (iso: string) => { if (!iso) return '—'; const m = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 60000)); return m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} d ago`; };
  // Counters only once there is news to count: no row of zeros, no "…" placeholders while loading.
  if (!st || !st.stories) return null;
  const tiles: [string, string][] = [
    [String(st.stories), 'stories, last 48 h'],
    [String(st.tz), 'from Tanzania'],
    [String(st.critical), 'critical alerts'],
    [String(st.sources), 'verified sources'],
  ];
  return (
    <div className="w-full flex-[0_1_360px] border-t border-basil-line pt-5">
      <div className="grid grid-cols-4 gap-3 sm:grid-cols-2 sm:gap-x-8 sm:gap-y-6">
        {tiles.map(([v, l]) => (
          <div key={l}>
            <span className="block font-display text-[24px] leading-none sm:text-[32px]">{v}</span>
            <span className="mt-1.5 block text-[11px] leading-tight text-basil-muted sm:text-[13px]">{l}</span>
          </div>
        ))}
      </div>
      <div className="mt-5 flex items-center gap-2 text-[12px] text-basil-muted"><span className="h-1.5 w-1.5 rounded-full bg-[#8CCBFA]" />Updated {ago(st.updated)} · refreshes every 2 hours</div>
    </div>
  );
}
