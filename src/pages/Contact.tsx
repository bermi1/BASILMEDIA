import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Clock, Loader2, Mail, MapPin, MessageSquareText, Navigation, Phone, Send } from 'lucide-react';
import { Sheet } from '@/os/ui';
import { useSettings } from '@/hooks/useData';
import { useSeo } from '@/hooks/useSeo';
import { useI18n } from '@/lib/i18n';
import { submit } from '@/lib/db';
import { isEmail, normaliseTzPhone, waLink } from '@/lib/format';
import { SocialRow } from '@/components/Footer';
import { WhatsApp } from '@/components/icons';

const TOPICS = ['Book a shoot', 'Get a quotation', 'Partnership', 'Media & press', 'Something else'];
const REPLY = [['whatsapp', 'WhatsApp'], ['call', 'Call'], ['email', 'Email']] as const;

export default function Contact() {
  const s = useSettings();
  const { t } = useI18n();
  useSeo('Contact', `WhatsApp, call ${s.phone}, email ${s.contact_email} or visit Basil Media in ${s.address}.`);
  const [topic, setTopic] = useState(TOPICS[0]);
  const [reply, setReply] = useState<(typeof REPLY)[number][0]>('whatsapp');
  const [f, setF] = useState({ name: '', contact: '', message: '' });
  const [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [err, setErr] = useState('');
  const [sheet, setSheet] = useState(false);
  const mapSrc = s.map_embed_url || `https://www.google.com/maps?q=${encodeURIComponent(s.address)}&output=embed`;
  const directions = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(s.address)}`;

  const send = async () => {
    if (f.name.trim().length < 2) return setErr('Please add your name.');
    if (!isEmail(f.contact) && !normaliseTzPhone(f.contact)) return setErr('Add an email or a Tanzanian phone number (07… or +255…).');
    if (f.message.trim().length < 3) return setErr('Tell us a little about what you need.');
    setErr('');
    setState('sending');
    try {
      await submit('bookings', {
        name: f.name.trim(), contact: normaliseTzPhone(f.contact) ?? f.contact.trim(), service: topic, preferred_date: null,
        message: `${f.message.trim()}\n\nPrefers reply by: ${reply}`, source: 'contact', status: 'new',
      });
      setState('sent');
    } catch (e) {
      setErr((e as Error).message);
      setState('idle');
    }
  };

  const actions = [
    { label: 'WhatsApp', sub: 'Fastest reply', href: waLink(s.whatsapp || s.phone, 'Hello Basil Media, '), icon: <span className="text-[#1FA855]"><WhatsApp width={22} height={22} /></span>, cls: '', ext: true },
    { label: 'Call us', sub: s.phone, href: `tel:${s.phone.replace(/\s/g, '')}`, icon: <Phone size={20} strokeWidth={1.5} className="text-basil-ink" />, cls: '' },
    { label: 'Email', sub: s.contact_email, href: `mailto:${s.contact_email}`, icon: <Mail size={20} strokeWidth={1.5} className="text-basil-ink" />, cls: '' },
    { label: 'Directions', sub: 'Open in Maps', href: directions, icon: <Navigation size={20} strokeWidth={1.5} className="text-basil-ink" />, cls: '', ext: true },
  ];
  const chip = (on: boolean) => `min-h-[38px] shrink-0 rounded-full px-4 text-[13.5px] transition ${on ? 'chip is-on' : 'chip'}`;

  const form = (
          <AnimatePresence mode="wait">
            {state === 'sent' ? (
              <motion.div key="ok" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} role="status" className="flex flex-col items-center gap-3 py-12 text-center">
                <CheckCircle2 size={56} className="text-basil" />
                <h2 className="m-0 text-[24px]">Asante, {f.name.split(' ')[0]}!</h2>
                <p className="m-0 max-w-xs text-basil-muted">We have your message about “{topic}”. Expect a {reply === 'call' ? 'call' : reply === 'email' ? 'reply by email' : 'WhatsApp message'} within one working day.</p>
                <button type="button" onClick={() => (setState('idle'), setF({ name: '', contact: '', message: '' }))} className="btn-outline mt-2">Send another message</button>
              </motion.div>
            ) : (
              <motion.form key="form" exit={{ opacity: 0 }} onSubmit={(e) => (e.preventDefault(), send())} noValidate className="flex flex-col gap-4">
                <div><h2 className="m-0 text-[28px] sm:text-[26px]">{t('sendMessage')}</h2><p className="m-0 mt-1 text-[14px] text-basil-muted">Takes under a minute.</p></div>
                <div>
                  <div className="mb-2 text-[13px] font-medium text-basil-ink">What’s it about?</div>
                  <div role="group" aria-label="Topic" className="scrollbar-none -mx-1 flex gap-2 overflow-x-auto px-1 pb-1 sm:flex-wrap">
                    {TOPICS.map((x) => <button key={x} type="button" aria-pressed={topic === x} onClick={() => setTopic(x)} className={chip(topic === x)}>{x}</button>)}
                  </div>
                </div>
                <Floating label={t('name')} value={f.name} onChange={(v) => setF({ ...f, name: v })} autoComplete="name" />
                <Floating label="Phone or email" value={f.contact} onChange={(v) => setF({ ...f, contact: v })} autoComplete="tel" inputMode="email" />
                <Floating label={t('message')} value={f.message} onChange={(v) => setF({ ...f, message: v })} textarea />
                <div>
                  <div className="mb-2 text-[13px] font-medium text-basil-ink">Reply to me by</div>
                  <div role="group" aria-label="Reply by" className="grid grid-cols-3 gap-1 rounded-full border border-basil-line p-1">
                    {REPLY.map(([k, l]) => <button key={k} type="button" aria-pressed={reply === k} onClick={() => setReply(k)} className={`h-9 rounded-full border-0 text-[14px] transition ${reply === k ? 'bg-basil text-white' : 'bg-transparent text-basil-muted hover:text-basil-ink'}`}>{l}</button>)}
                  </div>
                </div>
                {err && <p role="alert" className="m-0 text-sm font-medium text-red-700">{err}</p>}
                <button type="submit" disabled={state === 'sending'} className="btn-primary border-0 disabled:opacity-70">
                  {state === 'sending' ? <Loader2 className="animate-spin" size={18} /> : <Send size={18} />}{state === 'sending' ? 'Sending…' : t('sendMsgBtn')}
                </button>
              </motion.form>
            )}
          </AnimatePresence>
  );

  return (
    <div>
      <section>
        <div className="container-bm pb-10 pt-[112px] sm:pb-14 sm:pt-[168px]">
          <div className="kicker">{t('contact')} · Karibu</div>
          <h1 className="mb-0 mt-4 max-w-[15ch] text-[clamp(30px,3.8vw,50px)] leading-[1.02]">Let’s talk about <span className="text-glow">your next moment.</span></h1>
          <p className="lede m-0 mt-5 flex items-center gap-2 sm:mt-6"><Clock size={16} strokeWidth={1.6} />{s.office_hours || 'We reply within one working day.'}</p>
        </div>
        <div className="container-bm"><div className="h-px bg-basil-line" /></div>
      </section>

      <div className="container-bm relative grid gap-8 pb-16 pt-10 sm:gap-10 sm:pb-24 sm:pt-14 lg:grid-cols-[1fr_1.1fr] lg:items-start lg:gap-16">
        <div className="flex flex-col gap-8">
          <div className="grid grid-cols-2 gap-px overflow-hidden rounded-[6px] border border-basil-line bg-basil-line">
            {actions.map((a) => (
              <motion.a whileTap={{ scale: 0.97 }} key={a.label} href={a.href} target={a.ext ? '_blank' : undefined} rel={a.ext ? 'noreferrer' : undefined} className={`flex min-h-[120px] flex-col justify-between gap-4 bg-white p-4 text-basil-ink no-underline transition hover:bg-basil-mist hover:text-basil-ink sm:min-h-[140px] sm:p-6 ${a.cls}`}>
                <span className="flex h-6 items-center">{a.icon}</span>
                <span><b className="block font-display text-[20px]">{a.label}</b><span className="mt-0.5 block truncate text-[13.5px] text-basil-muted">{a.sub}</span></span>
              </motion.a>
            ))}
          </div>

          <button type="button" onClick={() => setSheet(true)} className="flex items-center gap-4 rounded-[6px] border border-basil-ink/80 bg-transparent p-4 text-left text-basil-ink lg:hidden">
            <MessageSquareText size={20} strokeWidth={1.5} />
            <span className="flex-1"><b className="block font-display text-[20px]">{t('sendMessage')}</b><span className="text-[13px] text-basil-muted">Booking, quotation, partnership…</span></span>
            <Send size={18} strokeWidth={1.5} />
          </button>
          <div className="overflow-hidden rounded-[6px] border border-basil-line bg-white">
            <div className="relative hidden h-[280px] sm:block">
              <iframe title="Basil Media office on the map" src={mapSrc} className="h-full w-full border-0" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
            </div>
            <div className="flex items-center gap-3 p-3.5 sm:p-4">
              <MapPin size={20} strokeWidth={1.5} className="shrink-0 text-basil-ink" />
              <div className="min-w-0 flex-1"><b className="block font-medium">Basil Media studio</b><span className="text-sm text-basil-muted">{s.address}</span></div>
              <a href={directions} target="_blank" rel="noreferrer" className="btn-outline !min-h-[40px] !px-4 !text-[14px]">Directions</a>
            </div>
          </div>
          <div className="hidden flex-col gap-3 border-t border-basil-line pt-6 sm:flex sm:flex-row sm:items-center sm:justify-between">
            <span className="kicker">Follow our work</span>
            <SocialRow dark={false} />
          </div>
        </div>

        <div className="hidden rounded-[6px] border border-basil-line bg-white p-5 sm:p-8 lg:sticky lg:top-28 lg:block">{form}</div>
      </div>
      <Sheet open={sheet} onClose={() => setSheet(false)} title={t('sendMessage')}>{form}</Sheet>
    </div>
  );
}

function Floating({ label, value, onChange, textarea, autoComplete, inputMode }: { label: string; value: string; onChange: (v: string) => void; textarea?: boolean; autoComplete?: string; inputMode?: 'email' | 'text' }) {
  const cls = 'peer w-full rounded-[4px] border border-basil-edge bg-white px-4 pb-2 pt-6 text-[15px] text-basil-ink outline-none transition placeholder:text-transparent focus:border-basil-ink';
  return (
    <label className="relative block">
      {textarea ? (
        <textarea rows={4} placeholder={label} value={value} onChange={(e) => onChange(e.target.value)} className={`${cls} resize-none`} />
      ) : (
        <input placeholder={label} value={value} onChange={(e) => onChange(e.target.value)} autoComplete={autoComplete} inputMode={inputMode} className={`${cls} h-[58px]`} />
      )}
      <span className="pointer-events-none absolute left-4 top-2 text-[11.5px] font-medium text-basil-muted transition-all peer-placeholder-shown:top-[18px] peer-placeholder-shown:text-[15px] peer-placeholder-shown:font-normal peer-focus:top-2 peer-focus:text-[11.5px] peer-focus:font-medium peer-focus:text-basil-ink">{label}</span>
    </label>
  );
}
