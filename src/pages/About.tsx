import { useState } from 'react';
import { Accent } from '@/components/Accent';
import { Link } from 'react-router-dom';
import { ArrowRight, Briefcase, Building2, CalendarCheck, Camera, Clapperboard, Download, Film, GraduationCap, HeartPulse, Lightbulb, Megaphone, Radio, Sparkles } from 'lucide-react';
import { settingsReady, useRows, useSettings } from '@/hooks/useData';
import { useSeo } from '@/hooks/useSeo';
import { useI18n } from '@/lib/i18n';
import { PageHero } from '@/components/PageHero';
import { Reveal } from '@/components/Reveal';

// Basil Media's own words (company profile). Kept here, structured, so the page can lay them out well.
const INTRO = [
  'Basil Media is a media production and digital communications company committed to empowering brands, institutions, organizations, and businesses through creative storytelling, innovative media solutions, and strategic digital visibility.',
  'We specialize in delivering professional media production services that help organizations communicate their impact, tell compelling stories, engage audiences, and strengthen their brand presence.',
];
const SERVICES = [
  { icon: Camera, name: 'Photography', line: 'Corporate, institutional, event, and professional photography.' },
  { icon: Clapperboard, name: 'Videography', line: 'Event coverage, corporate videos, documentaries, and promotional productions.' },
  { icon: Radio, name: 'Live Streaming', line: 'Professional live broadcasting for conferences, meetings, and major events.' },
  { icon: Film, name: 'Documentary Production', line: 'Telling impactful stories through creative visual storytelling.' },
  { icon: Megaphone, name: 'Digital Marketing', line: 'Brand visibility, digital campaigns, and social media management.' },
  { icon: Sparkles, name: 'Content Creation', line: 'Strategic multimedia content for institutions, NGOs, companies, and individuals.' },
  { icon: CalendarCheck, name: 'Event Media Coverage', line: 'Comprehensive photography, videography, interviews, and real-time event updates.' },
];
const FOCUS = [
  { icon: HeartPulse, name: 'Health' },
  { icon: GraduationCap, name: 'Education' },
  { icon: Lightbulb, name: 'Innovation' },
  { icon: Briefcase, name: 'Entrepreneurship' },
  { icon: Building2, name: 'Corporate & Institutional Communications' },
];
const VISION = 'To become a leading African media and communications company, using creativity, technology, and storytelling to inspire change, amplify impact, and create opportunities for the next generation.';
const MISSION = 'To deliver innovative, high-quality media and digital communication solutions while creating opportunities for young people to develop practical skills, gain experience, and participate in the creative economy.';

export default function About() {
  const s = useSettings();
  const { t } = useI18n();
  useSeo('About Us', INTRO[0]);
  const { rows: allPartners } = useRows('partners');
  // one logo per partner, even if the same partner was saved twice
  const partners = allPartners.filter((p, i, a) => a.findIndex((q) => q.name.trim().toLowerCase() === p.name.trim().toLowerCase()) === i);

  return (
    <>
      <PageHero kicker={t('about')} image="/img/team/crew-on-set.webp"
        title={<>Empowering the next generation <span className="text-glow">through media.</span></>}
        sub="Media production and digital communications for brands, institutions, organizations and businesses." />

      {/* WHO WE ARE — the team beside our own words */}
      <Reveal className="container-bm section grid items-center gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
        <div className="lg:order-2">
          <div className="kicker">Who we are</div>
          <p className="m-0 mt-5 max-w-[34ch] font-display text-[24px] leading-[1.4] text-basil-ink sm:text-[24px] sm:leading-[1.35]">{INTRO[0]}</p>
          <p className="lede m-0 mt-6">{INTRO[1]}</p>
        </div>
        <figure className="m-0 lg:order-1">
          {settingsReady()
            ? <div className="frame zoom overflow-hidden"><img src={s.about_image_url || '/img/team/basil-media-team.webp'} alt="The Basil Media team" className="block h-auto w-full" /></div>
            : <div className="aspect-[16/10] w-full rounded-[4px] bg-basil-mist" />}
          <figcaption className="mt-3 text-[13px] text-basil-muted">The team · Upanga, Dar es Salaam</figcaption>
        </figure>
      </Reveal>

      {/* WHAT WE DO */}
      <section className="band-pale">
        <div className="container-bm section">
          <div className="kicker">What we do</div>
          <h2 className="h-section m-0 mt-3"><Accent>Our services</Accent></h2>
          <Reveal><ul className="m-0 mt-10 grid list-none grid-cols-1 gap-x-10 p-0 sm:mt-14 sm:grid-cols-2 lg:grid-cols-4">
            {SERVICES.map(({ icon: Icon, name, line }) => (
              <li key={name} className="flex gap-4 border-t border-basil-edge py-6 sm:block sm:pb-10">
                <span className="icon-chip"><Icon size={20} strokeWidth={1.5} /></span>
                <span className="block min-w-0 sm:mt-5">
                  <b className="block font-display text-[22px] leading-tight">{name}</b>
                  <span className="mt-2 block text-[15px] leading-relaxed text-basil-muted">{line}</span>
                </span>
              </li>
            ))}
            <li className="border-t border-basil-edge py-6 sm:pb-10">
              <b className="block font-display text-[22px] leading-tight sm:mt-[64px]">Have a project in mind?</b>
              <Link to="/#book" className="link-quiet mt-3">Book a session <ArrowRight size={15} strokeWidth={1.6} /></Link>
            </li>
          </ul></Reveal>
        </div>
      </section>

      {/* FOCUS AREAS */}
      <section className="container-bm section">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.35fr] lg:gap-20">
          <div>
            <div className="kicker">Our focus areas</div>
            <h2 className="h-section m-0 mt-3 max-w-[14ch]">Where our <span className="text-glow">stories</span> come from</h2>
          </div>
          <ul className="m-0 list-none border-b border-basil-line p-0">
            {FOCUS.map(({ icon: Icon, name }) => (
              <li key={name} className="group flex items-center gap-4 border-t border-basil-line py-4 font-display text-[20px] text-basil-ink transition-colors duration-300 hover:text-basil sm:py-5 sm:text-[24px]">
                <span className="icon-chip is-sm"><Icon size={17} strokeWidth={1.6} /></span>{name}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* VISION + MISSION — on the deep-blue band */}
      <section className="band-navy">
        <Reveal className="container-bm section grid gap-12 sm:grid-cols-2 sm:gap-16">
          <div>
            <div className="kicker">Our vision</div>
            <p className="m-0 mt-5 font-display text-[22px] leading-[1.45] text-basil-ink sm:text-[26px]">{VISION}</p>
          </div>
          <div>
            <div className="kicker">Our mission</div>
            <p className="m-0 mt-5 font-display text-[22px] leading-[1.45] text-basil-ink sm:text-[26px]">{MISSION}</p>
          </div>
        </Reveal>
      </section>

      {/* PARTNERS */}
      {partners.length > 0 && (
        <section className="container-bm py-14 sm:py-20">
          <div className="kicker mb-10 text-center">{t('partnersWith')}</div>
          {/* Centred, wrapping rows: the last row is balanced instead of leaving empty cells */}
          <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-7 sm:gap-x-14">
            {partners.map((p) => (
              <span key={p.id} className="flex h-12 items-center justify-center text-center text-sm font-semibold text-basil-muted">
                <Logo name={p.name} src={p.logo_url} />
              </span>
            ))}
          </div>
        </section>
      )}

      {/* CLOSING LINE — plain words and one button */}
      <section className="band-pale"><div className="container-bm section text-center">
        <p className="mx-auto m-0 max-w-[22ch] font-display text-[26px] !font-normal leading-[1.15] text-basil-ink sm:text-[36px]">Basil Media — Empowering the next generation <span className="text-glow">through media.</span></p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Link to="/#book" className="btn-primary">{t('book')} <ArrowRight size={16} strokeWidth={1.8} /></Link>
          {s.company_profile_url && (
            <a href={s.company_profile_url} target="_blank" rel="noreferrer" download className="btn-outline"><Download size={16} strokeWidth={1.6} />{t('downloadProfile')}</a>
          )}
        </div>
      </div></section>
    </>
  );
}

/** Partner logo, or the name if there is no logo or it fails to load. */
function Logo({ name, src }: { name: string; src: string }) {
  const [bad, setBad] = useState(false);
  return src && !bad ? <img src={src} alt={name} onError={() => setBad(true)} className="max-h-10 max-w-[130px] object-contain opacity-60 grayscale transition hover:opacity-100 hover:grayscale-0" /> : <>{name}</>;
}
