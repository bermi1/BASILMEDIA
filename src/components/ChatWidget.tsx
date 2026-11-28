// Floating "Chat with us": opens a small card with one-tap WhatsApp, Instagram, and (on computers) a QR code
// to scan with a phone. Links come from Site settings; anything without a real profile link is hidden.
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import qrcode from 'qrcode-generator';
import { useSettings } from '@/hooks/useData';
import { isProfileUrl, waLink } from '@/lib/format';
import { Instagram, WhatsApp } from './icons';

// QR drawn on the device as an SVG (no outside service sees who opens the chat)
function qr(data: string) {
  const q = qrcode(0, 'M');
  q.addData(data);
  q.make();
  const n = q.getModuleCount();
  let d = '';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 ${n + 4} ${n + 4}" shape-rendering="crispEdges"><rect x="-2" y="-2" width="${n + 4}" height="${n + 4}" fill="#fff"/><path d="${d}" fill="#0E1726"/></svg>`)}`;
}

export function ChatWidget() {
  const s = useSettings();
  const [open, setOpen] = useState(false);
  const wa = s.whatsapp || s.phone;
  const waUrl = wa ? waLink(wa, 'Hello Basil Media, ') : '';
  const ig = isProfileUrl(s.socials?.instagram) ? s.socials.instagram! : '';
  // Instagram first once the settings have loaded, unless the visitor picked a tab
  const [picked, setScan] = useState<'instagram' | 'whatsapp' | null>(null);
  const scan = picked ?? (ig ? 'instagram' : 'whatsapp');
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    addEventListener('keydown', k);
    return () => removeEventListener('keydown', k);
  }, [open]);
  if (!waUrl && !ig) return null;
  const scanUrl = scan === 'instagram' ? ig : waUrl;

  return (
    <div className="fixed bottom-[74px] right-4 z-40 md:bottom-6 md:right-6">
      <AnimatePresence>
        {open && (
          <motion.div role="dialog" aria-label="Chat with Basil Media" initial={{ opacity: 0, y: 14, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 10, scale: 0.97 }} transition={{ type: 'spring', stiffness: 380, damping: 30 }} className="absolute bottom-[calc(100%+12px)] right-0 w-[min(320px,calc(100vw-24px))] origin-bottom-right overflow-hidden rounded-[8px] border border-basil-line bg-white shadow-[0_24px_60px_-24px_rgba(17,20,26,0.35)]">
            <div className="flex items-center gap-3 border-b border-basil-line px-4 py-3.5 text-basil-ink">
              <img src="/logo.svg" alt="" className="h-9 w-9" />
              <div className="min-w-0 flex-1"><b className="block text-[15px] font-medium leading-tight">Basil Media</b><span className="flex items-center gap-1.5 text-[12px] text-basil-muted"><span className="h-1.5 w-1.5 rounded-full bg-basil" />Usually replies within an hour</span></div>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="flex h-9 w-9 items-center justify-center rounded-full border-0 bg-transparent text-basil-muted hover:text-basil-ink"><X size={17} /></button>
            </div>
            <div className="flex flex-col gap-2 p-3">
              {waUrl && <a href={waUrl} target="_blank" rel="noreferrer" className="flex h-12 items-center gap-3 rounded-[6px] border border-basil-line px-4 text-[14.5px] font-medium text-basil-ink no-underline hover:border-basil-edge hover:text-basil-ink"><span className="text-[#1FA855]"><WhatsApp width={20} height={20} /></span>Chat on WhatsApp</a>}
              {ig && <a href={ig} target="_blank" rel="noreferrer" className="flex h-12 items-center gap-3 rounded-[6px] border border-basil-line px-4 text-[14.5px] font-medium text-basil-ink no-underline hover:border-basil-edge hover:text-basil-ink"><span className="text-[#C13584]"><Instagram width={19} height={19} /></span>Follow on Instagram</a>}
              {/* QR: only useful on a computer — scan with your phone */}
              <div className="mt-1 hidden flex-col items-center gap-2 rounded-[6px] bg-basil-mist p-3 md:flex">
                {ig && waUrl && (
                  <div role="tablist" className="flex rounded-full bg-white p-0.5 text-[12px] font-semibold">
                    {(['instagram', 'whatsapp'] as const).map((k) => <button key={k} type="button" role="tab" aria-selected={scan === k} onClick={() => setScan(k)} className={`h-7 rounded-full border-0 px-3 font-medium capitalize ${scan === k ? 'bg-basil text-white' : 'bg-transparent text-basil-muted'}`}>{k}</button>)}
                  </div>
                )}
                <img src={qr(scanUrl)} alt={`QR code to open Basil Media on ${scan === 'instagram' ? 'Instagram' : 'WhatsApp'}`} width={150} height={150} className="keep-light h-[150px] w-[150px] rounded-xl bg-white p-1.5" loading="lazy" />
                <span className="text-center text-[12px] text-basil-muted">Scan with your phone camera to open {scan === 'instagram' ? 'our Instagram' : 'WhatsApp chat'}</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* a compact 48px circle on every screen; its label shows only on hover */}
      <div className="group relative">
        <motion.button type="button" whileTap={{ scale: 0.94 }} onClick={() => setOpen(!open)} aria-expanded={open} aria-label={open ? 'Close chat options' : 'Chat with us'} className="flex h-12 w-12 items-center justify-center rounded-full border border-basil-line bg-white p-0 text-basil-ink shadow-[0_8px_20px_-10px_rgba(7,43,78,0.35)] transition hover:border-basil-edge">
          {open ? <X size={20} /> : <span className="flex text-[#1FA855]"><WhatsApp width={22} height={22} /></span>}
        </motion.button>
        {!open && <span role="tooltip" className="pointer-events-none absolute right-[calc(100%+10px)] top-1/2 hidden -translate-y-1/2 whitespace-nowrap rounded-full bg-[#0E1726] px-3 py-1.5 text-[13px] text-white opacity-0 transition-opacity duration-200 group-hover:opacity-100 md:block">Chat with us</span>}
      </div>
    </div>
  );
}
