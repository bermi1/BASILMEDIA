// Compact booking card: name + phone, tap a service, write the full inquiry, send.
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Loader2, Send } from 'lucide-react';
import { submit } from '@/lib/db';
import { isEmail, normaliseTzPhone } from '@/lib/format';
import { useI18n } from '@/lib/i18n';
import { useRows } from '@/hooks/useData';

/** `interest`: opened from a film or gallery — a compact, stacked form with the piece named in the message. */
export function BookingForm({ interest }: { interest?: { title: string; category?: string } } = {}) {
  const { t } = useI18n();
  const { rows: services } = useRows('services', { publishedOnly: true });
  const [f, setF] = useState({ name: '', contact: '', service: '', date: '', message: interest ? `I'd like something like "${interest.title}"${interest.category ? ` (${interest.category})` : ''}. ` : '' });
  const [err, setErr] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle');
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });

  const send = async () => {
    if (f.name.trim().length < 2) return setErr('Please add your name.');
    if (!isEmail(f.contact) && !normaliseTzPhone(f.contact)) return setErr('Add a phone number (07…) or an email.');
    setErr('');
    setState('sending');
    try {
      await submit('bookings', {
        name: f.name.trim(), contact: normaliseTzPhone(f.contact) ?? f.contact.trim(), service: f.service || 'Not sure yet',
        preferred_date: f.date || null, message: f.message.trim(), source: 'booking', status: 'new',
      });
      setState('sent');
    } catch (e) {
      setErr((e as Error).message);
      setState('idle');
    }
  };

  // In the film pop-up: the compact dark card. On the page: a calm white form.
  if (interest) return <InterestForm {...{ t, f, set, state, err, send }} />;
  const field = 'h-12 w-full rounded-xl border border-basil-line bg-white px-4 text-[15px] text-basil-ink outline-none transition placeholder:text-basil-muted/70 focus:border-basil';
  return (
    <div className="mx-auto max-w-[760px] text-center">
      <h2 className="h-section m-0">{t('bookTitle')}</h2>
      <p className="m-0 mt-2 text-[16px] text-basil-muted">{t('bookSub')}</p>
      <AnimatePresence mode="wait">
        {state === 'sent' ? (
          <motion.div key="ok" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} role="status" className="mt-8 flex items-center justify-center gap-3 rounded-2xl border border-basil-line p-5 text-[15px]">
            <CheckCircle2 className="shrink-0 text-basil" /><span><b>{t('thanks')}</b> {t('thanksSub')}</span>
          </motion.div>
        ) : (
          <motion.form key="f" exit={{ opacity: 0 }} onSubmit={(e) => (e.preventDefault(), send())} noValidate className="mt-8 grid grid-cols-1 gap-3 text-left sm:grid-cols-2">
            <label><span className="sr-only">{t('name')}</span><input className={field} value={f.name} onChange={set('name')} placeholder="Your name" autoComplete="name" /></label>
            <label><span className="sr-only">Phone or email</span><input className={field} value={f.contact} onChange={set('contact')} placeholder="Phone or email" autoComplete="tel" /></label>
            <label><span className="sr-only">{t('service')}</span>
              <select className={`${field} appearance-none`} value={f.service} onChange={set('service')}>
                <option value="">Service (optional)</option>
                {services.map((x) => <option key={x.id} value={x.title}>{x.title}</option>)}
              </select>
            </label>
            <label><span className="sr-only">{t('date')} (optional)</span><input type="date" className={field} value={f.date} onChange={set('date')} min={new Date().toISOString().slice(0, 10)} /></label>
            <label className="sm:col-span-2"><span className="sr-only">Your inquiry</span><textarea rows={4} className={`${field} h-auto resize-y py-3`} value={f.message} onChange={set('message')} placeholder="Tell us about it — event, date, venue, what you need" /></label>
            {err && <p role="alert" className="m-0 text-[14px] font-medium text-red-700 sm:col-span-2">{err}</p>}
            <div className="sm:col-span-2 sm:text-center">
              <button type="submit" disabled={state === 'sending'} className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full border-0 bg-basil px-8 text-[15px] font-semibold text-white transition hover:bg-basil-deep disabled:opacity-70 sm:w-auto">
                {state === 'sending' ? <Loader2 className="animate-spin" size={16} /> : <Send size={16} />}{state === 'sending' ? 'Sending…' : 'Send inquiry'}
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}

type FormBits = {
  t: ReturnType<typeof useI18n>['t'];
  f: { name: string; contact: string; service: string; date: string; message: string };
  set: (k: 'name' | 'contact' | 'service' | 'date' | 'message') => (e: { target: { value: string } }) => void;
  state: 'idle' | 'sending' | 'sent';
  err: string;
  send: () => void;
};
/** The compact dark form inside the film pop-up ("Want something like this?"). */
function InterestForm({ t, f, set, state, err, send }: FormBits) {
  const input = 'h-11 w-full rounded-xl border-0 bg-white/95 px-3.5 text-[14.5px] text-basil-ink outline-none placeholder:text-basil-muted/70 focus:ring-2 focus:ring-basil-sky';
  return (
    <div className="on-dark rounded-[20px] bg-white/[0.06] p-4 text-white ring-1 ring-white/10">
      <h3 className="m-0 text-[16px] font-semibold">Want something like this?</h3>
      <p className="m-0 mt-0.5 text-[12.5px] text-white/60">Leave your details — we reply within one working day.</p>
      <AnimatePresence mode="wait">
        {state === 'sent' ? (
          <motion.div key="ok" initial={{ opacity: 0 }} animate={{ opacity: 1 }} role="status" className="mt-3 flex items-center gap-3 rounded-2xl bg-white/[0.1] p-4 text-[15px]">
            <CheckCircle2 className="shrink-0 text-basil-sky" /><span><b>{t('thanks')}</b> {t('thanksSub')}</span>
          </motion.div>
        ) : (
          <motion.form key="f" exit={{ opacity: 0 }} onSubmit={(e) => (e.preventDefault(), send())} noValidate className="mt-3 grid grid-cols-2 gap-2.5">
            <label><span className="sr-only">{t('name')}</span><input className={input} value={f.name} onChange={set('name')} placeholder="Your name" autoComplete="name" /></label>
            <label><span className="sr-only">Phone or email</span><input className={input} value={f.contact} onChange={set('contact')} placeholder="Phone or email" autoComplete="tel" /></label>
            <label className="col-span-2"><span className="sr-only">Your inquiry</span><textarea rows={3} className={`${input} h-auto resize-y py-2.5`} value={f.message} onChange={set('message')} /></label>
            <label><span className="sr-only">{t('date')} (optional)</span><input type="date" className={`${input} text-[13.5px]`} value={f.date} onChange={set('date')} min={new Date().toISOString().slice(0, 10)} /></label>
            <button type="submit" disabled={state === 'sending'} className="flex h-11 items-center justify-center gap-2 rounded-xl border-0 bg-white px-5 text-[14.5px] font-semibold text-basil-night disabled:opacity-70">
              {state === 'sending' ? <Loader2 className="animate-spin" size={16} /> : <Send size={16} />}{state === 'sending' ? 'Sending…' : 'Send'}
            </button>
            {err && <p role="alert" className="col-span-2 m-0 text-[13px] font-medium text-sun-soft">{err}</p>}
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
