import { useState } from 'react';
import { motion } from 'framer-motion';
import { useRows } from '@/hooks/useData';
import { useSeo } from '@/hooks/useSeo';
import { useI18n } from '@/lib/i18n';
import { videoOrientation, youtubeThumb } from '@/lib/video';
import { useMeasuredShapes } from '@/lib/videoShape';
import { PageHero } from '@/components/PageHero';
import { WatchMore } from '@/components/WorkVideos';
import { WorkPlayer } from '@/components/WorkPlayer';
import { JustifiedRows, type GlanceItem } from './Home';

// A short, curated portfolio: Videos and Photos (Pixieset galleries). Videos keep their real shape —
// portrait films stay tall, landscape films stay wide — in balanced rows. The full archive is on Instagram/YouTube.
export default function OurWork() {
  const { t } = useI18n();
  useSeo('Our Work', 'Films and photo galleries by Basil Media. Watch more on Instagram and YouTube.');
  const { rows } = useRows('projects_public', { publishedOnly: true });
  const measured = useMeasuredShapes(rows.map((p) => p.video_url));
  const isPhoto = (p: (typeof rows)[number]) => p.category === 'Photo Stories' || /pixieset\.com/i.test(p.external_url ?? '');
  const toItem = (p: (typeof rows)[number]): GlanceItem => {
    const o = (p as { orientation?: string }).orientation;
    return {
      id: p.id, title: p.title, url: isPhoto(p) ? '' : p.video_url, link: p.external_url, poster: p.image_url || youtubeThumb(p.video_url),
      sub: isPhoto(p) ? 'Photo gallery' : p.category, desc: p.description, client: p.client,
      shape: isPhoto(p) ? 'landscape' : o === 'portrait' || o === 'landscape' ? o : measured[p.video_url] ?? videoOrientation(p.video_url),
    };
  };
  const videos = rows.filter((p) => !isPhoto(p) && p.video_url).map(toItem);
  // a gallery shows once it has a cover picture (no empty placeholder boxes)
  const photos = rows.filter((p) => isPhoto(p) && p.image_url).map(toItem);
  const tabs = [['Videos', videos], ['Photos', photos]] as const;
  const [tab, setTab] = useState<'Videos' | 'Photos'>('Videos');
  // Films are grouped by their category (Corporate, Films & Documentaries, …) — chips appear as work is added.
  const cats = [...new Set(videos.map((v) => v.sub).filter(Boolean))];
  const [cat, setCat] = useState('All');
  const list = tab === 'Videos' ? videos.filter((v) => cat === 'All' || v.sub === cat) : photos;
  const [playing, setPlaying] = useState<number | null>(null);

  return (
    <>
      <PageHero kicker={t('ourWork')} title={<>Every frame, <span className="text-glow">on purpose.</span></>} />
      <section className="container-bm pb-16 pt-8 sm:pb-24 sm:pt-12">
        <div role="tablist" aria-label="Work type" className="mb-5 flex gap-8 sm:mb-6">
          {tabs.map(([k, items]) => (
            <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => (setTab(k), setCat('All'))} disabled={!items.length} className={`relative border-0 bg-transparent px-0 pb-2 font-display text-[24px] disabled:opacity-40 sm:text-[28px] ${tab === k ? 'text-basil-ink' : 'text-basil-muted hover:text-basil-ink'}`}>
              {tab === k && <motion.span layoutId="work-tab" className="absolute inset-x-0 bottom-0 h-px bg-basil-ink" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
              <span className="relative">{k}</span>
            </button>
          ))}
        </div>
        {tab === 'Videos' && cats.length > 1 && (
          <div role="group" aria-label="Category" className="scrollbar-none -mx-5 mb-8 flex justify-start gap-2 overflow-x-auto px-5 sm:mx-0 sm:px-0">
            {['All', ...cats].map((c) => (
              <button key={c} type="button" aria-pressed={cat === c} onClick={() => setCat(c)}
                className={`h-9 shrink-0 whitespace-nowrap rounded-full border bg-transparent px-4 text-[13.5px] transition ${cat === c ? 'border-basil-ink text-basil-ink' : 'border-basil-line text-basil-muted hover:border-basil-edge hover:text-basil-ink'}`}>{c}</button>
            ))}
          </div>
        )}
        {list.length ? <JustifiedRows key={tab + cat} items={list} keepAll onOpen={setPlaying} /> : <p className="py-16 text-center text-basil-muted">New work is added every month.</p>}
        <WorkPlayer items={list} index={playing} onIndex={setPlaying} onClose={() => setPlaying(null)} />
        <WatchMore />
      </section>
    </>
  );
}
