import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSettings } from '@/hooks/useData';
import { useI18n } from '@/lib/i18n';
import { submit } from '@/lib/db';
import { isEmail, normaliseTzPhone, waLink } from '@/lib/format';
import { SOCIALS } from './icons';

export function SocialRow({ dark = true }: { dark?: boolean }) {
  const s = useSettings();
  return (
    <div className="flex flex-wrap gap-2.5">
      {SOCIALS.filter(({ key }) => s.socials?.[key]).map(({ key, label, Icon }) => (
        <a
          key={key}
          href={s.socials[key]}
          target="_blank"
          rel="noreferrer"
          aria-label={label}
          className={`flex h-9 w-9 items-center justify-center rounded-full border transition ${dark ? 'border-white/20 bg-transparent text-white/80 hover:border-white/60 hover:text-white' : 'border-basil-edge bg-transparent text-basil-ink hover:border-basil-ink hover:text-basil-ink'}`}
        >
          <Icon />
        </a>
      ))}
    </div>
  );
}

export function Footer() {
  const { t } = useI18n();
  const s = useSettings();
  const [contact, setContact] = useState('');
  const [msg, setMsg] = useState('');

  const quickSubscribe = async () => {
    const phone = normaliseTzPhone(contact);
    if (!phone && !isEmail(contact)) return setMsg('Enter a Tanzanian phone (07…) or an email.');
    try {
      await submit('subscribers', {
        full_name: '', phone: phone ?? '', email: phone ? '' : contact.trim(), language: 'en', channel: phone ? 'sms' : 'email',
        sector: 'Health', source: 'website-footer', consent: true, consent_at: new Date().toISOString(), specialties: [], status: 'pending',
      });
      setContact('');
      setMsg('Thank you — check your phone or inbox to confirm.');
    } catch (e) {
      setMsg((e as Error).message);
    }
  };

  return (
    <footer className="relative overflow-hidden bg-basil-night text-white/70">
      <div className="container-bm grid grid-cols-2 gap-x-6 gap-y-8 gap-y-10 pb-12 pt-16 sm:pt-24 lg:grid-cols-[1.6fr_1fr_1fr_1.6fr] lg:gap-12">
        <div className="col-span-2 flex flex-col gap-3.5 lg:col-span-1">
          <img src={s.logo_reverse_url && !s.logo_reverse_url.endsWith('/logo-reverse.svg') ? s.logo_reverse_url : '/brand/basil-media-logo-white.svg'} alt="Basil Media — Health Education Innovation" className="h-16 w-auto self-start sm:h-20" />
          <p className="m-0 max-w-[380px] text-[14px] leading-relaxed">{s.footer_about}</p>
          <SocialRow />
        </div>
        <nav aria-label="Footer" className="flex flex-col gap-2 text-[14px]">
          <b className="mb-2 font-sans text-[12px] font-medium uppercase tracking-[0.14em] text-[#8CCBFA]">{t('explore')}</b>
          {[['/services', t('services')], ['/our-work', t('ourWork')], ['/about', t('about')], ['/health-news', t('healthNews')], ['/find-me', t('findPhotos')], ['/contact', t('contact')]].map(([to, l]) => (
            <Link key={to} to={to} className="text-white/80 no-underline hover:text-white">{l}</Link>
          ))}
        </nav>
        <div className="flex flex-col gap-2 text-[14px]">
          <b className="mb-2 font-sans text-[12px] font-medium uppercase tracking-[0.14em] text-[#8CCBFA]">{t('contact')}</b>
          <a href={`tel:${s.phone.replace(/\s/g, '')}`} className="text-white/80 no-underline hover:text-white">{s.phone}</a>
          <a href={`mailto:${s.contact_email}`} className="break-words text-white/80 no-underline hover:text-white">{s.contact_email}</a>
          <span>{s.address}</span>
          {s.office_hours && <span className="text-xs">{s.office_hours}</span>}
        </div>
        <div className="col-span-2 flex flex-col gap-2.5 lg:col-span-1">
          <b className="mb-2 font-sans text-[12px] font-medium uppercase tracking-[0.14em] text-[#8CCBFA]">Basil Health Brief</b>
          <span className="text-[14px]">Weekly health news for clinicians · English or Kiswahili.</span>
          <form onSubmit={(e) => (e.preventDefault(), quickSubscribe())} className="mt-1 flex gap-2 rounded-full border border-white/20 bg-white/[0.06] p-1 pl-2 transition focus-within:border-[#8CCBFA]/70">
            <label className="sr-only" htmlFor="foot-sub">{t('phoneOrEmail')}</label>
            <input id="foot-sub" value={contact} onChange={(e) => setContact(e.target.value)} placeholder={t('phoneOrEmail')} className="min-w-0 flex-1 border-0 bg-transparent px-2.5 text-white outline-none placeholder:text-white/45" />
            <button type="submit" className="rounded-full border-0 bg-basil px-5 py-2.5 text-[14px] font-medium text-white transition hover:bg-[#0A64A6]">{t('subscribe')}</button>
          </form>
          {msg && <span role="status" className="text-sm text-white/80">{msg}</span>}
        </div>
      </div>
      <div className="container-bm flex flex-wrap justify-between gap-x-4 gap-y-2 border-t border-white/10 py-6 text-[12px] text-white/55">
        <span>© {new Date().getFullYear()} Basil Media · Dar es Salaam · <span>Designed &amp; powered by <b className="font-medium text-white/80">Bermi Techs</b></span></span>
        <span className="flex flex-wrap gap-4">
          <Link to="/privacy" className="text-white/55 no-underline hover:text-white">{t('privacy')}</Link>
          <Link to="/privacy/face-search" className="text-white/55 no-underline hover:text-white">{t('faceData')}</Link>
          <Link to="/login" className="text-white/55 no-underline hover:text-white">{t('login')}</Link>
        </span>
      </div>
    </footer>
  );
}

export function WhatsAppButton() {
  const { t } = useI18n();
  const s = useSettings();
  return (
    <a href={waLink(s.whatsapp || s.phone, 'Hello Basil Media, ')} target="_blank" rel="noreferrer" className="fixed bottom-[22px] right-[22px] z-30 hidden h-14 w-14 items-center justify-center md:flex gap-2.5 rounded-full bg-[#25D366] font-bold text-white no-underline shadow-[0_14px_30px_rgba(37,211,102,0.45)] transition hover:scale-105 hover:text-white md:bottom-[22px] md:right-[22px] md:h-auto md:w-auto md:py-3.5 md:pl-4 md:pr-5" aria-label="Chat with us on WhatsApp">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 20 L5.3 16.2 A8 8 0 1 1 8 18.8 Z" />
      </svg>
      <span className="hidden md:inline">{t('chat')}</span>
    </a>
  );
}
