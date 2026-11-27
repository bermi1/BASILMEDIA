import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Briefcase, Camera, Check, Mic, Radio, Sparkles, Video } from 'lucide-react';
import { useRows } from '@/hooks/useData';
import { useSeo } from '@/hooks/useSeo';
import { useI18n } from '@/lib/i18n';
import { VideoEmbed } from '@/components/VideoEmbed';
import { Media } from '@/components/Media';
import { Reveal } from '@/components/Reveal';
import { Sheet } from '@/os/ui';
import { PageHero } from '@/components/PageHero';
import { youtubeThumb } from '@/lib/video';

const ICONS: Record<string, typeof Video> = { video: Video, camera: Camera, mic: Mic, radio: Radio, sparkles: Sparkles, briefcase: Briefcase };
// Same four steps as the landing page.
const STEPS = [
  ['Brief', 'We listen and agree the plan and budget.'],
  ['Shoot', 'Our crew films and photographs on location or in studio.'],
  ['Edit', 'Edit, colour, sound and subtitles in EN / SW.'],
  ['Deliver', 'Files, gallery and reels on the agreed date.'],
];

export default function Services() {
  const { t } = useI18n();
  useSeo('Services', 'Video production, photography, podcasts, live streaming, brand storytelling and corporate content from Dar es Salaam.');
  const { rows } = useRows('services', { publishedOnly: true });
  const { hash } = useLocation();
  const nav = useNavigate();
  const [open, setOpen] = useState<string | null>(null);
  useEffect(() => setOpen(hash ? hash.slice(1) : null), [hash]);
  const cur = rows.find((s) => s.slug === open);
  const close = () => (setOpen(null), nav('/services', { replace: true }));

  return (
    <>
      <PageHero kicker={t('services')} title={<>One team, from brief <span className="text-glow">to final cut.</span></>} sub="Every service, one crew, one invoice." />

      <section className="container-bm section">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((s, i) => {
            const Icon = ICONS[s.icon] ?? Video;
            return (
              <Reveal key={s.id} delay={i * 0.04}>
                <motion.button whileTap={{ scale: 0.98 }} type="button" id={s.slug} onClick={() => nav(`/services#${s.slug}`, { replace: true })} className="group flex h-full w-full scroll-mt-24 flex-col overflow-hidden rounded-[6px] border border-basil-line bg-white p-0 text-left transition hover:border-basil-edge">
                  <span className="flex flex-1 flex-col p-6 sm:p-8">
                    <Icon size={22} strokeWidth={1.4} className="text-basil-ink" />
                    <b className="mt-6 font-display text-[24px] leading-tight text-basil-ink sm:mt-10">{s.title}</b>
                    <span className="mt-2 line-clamp-3 text-[15px] leading-relaxed text-basil-muted">{s.short}</span>
                    <span className="mt-auto flex items-center gap-1.5 pt-6 text-[14px] text-basil-ink transition group-hover:text-basil">Details <ArrowRight size={14} strokeWidth={1.6} /></span>
                  </span>
                </motion.button>
              </Reveal>
            );
          })}
        </div>
      </section>

      <section className="border-t border-basil-line bg-basil-mist">
        <div className="container-bm section">
          <div className="kicker">How we work</div>
          <h2 className="h-section m-0 mb-10 mt-3 sm:mb-14">Four steps, <span className="text-glow">no surprises</span></h2>
          <ol className="m-0 grid list-none grid-cols-1 gap-8 p-0 sm:grid-cols-4 sm:gap-10">
            {STEPS.map(([title, text], i) => (
              <li key={title} className="border-t border-basil-edge pt-5">
                <span className="font-display text-[22px] leading-none text-basil-muted">0{i + 1}</span>
                <b className="mt-5 block text-[16px] font-medium">{title}</b>
                <span className="mt-1.5 block text-[15px] leading-relaxed text-basil-muted">{text}</span>
              </li>
            ))}
          </ol>
          <Link to="/#book" className="btn-primary mt-12 w-full sm:w-auto">{t('book')} <ArrowRight size={16} strokeWidth={1.8} /></Link>
        </div>
      </section>

      <Sheet open={!!cur} onClose={close} title={cur?.title ?? ''}>
        {cur && (
          <div className="flex flex-col gap-4">
            <div className="overflow-hidden rounded-2xl">
              {cur.video_url ? <VideoEmbed url={cur.video_url} title={cur.title} poster={cur.image_url || youtubeThumb(cur.video_url)} /> : <Media src={cur.image_url} index={rows.indexOf(cur)} overlay={false} className="aspect-video" />}
            </div>
            <p className="m-0 leading-relaxed text-basil-muted">{cur.description}</p>
            <ul className="m-0 grid list-none grid-cols-2 gap-2 p-0">
              {cur.deliverables.map((d) => <li key={d} className="flex items-center gap-2 rounded-xl bg-basil-mist px-3 py-2.5 text-sm font-medium"><Check size={16} className="shrink-0 text-basil" />{d}</li>)}
            </ul>
            <Link to="/#book" className="btn-primary h-12">Book {cur.title}</Link>
          </div>
        )}
      </Sheet>
    </>
  );
}
