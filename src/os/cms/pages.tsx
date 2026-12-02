import { useEffect, useRef, useState } from 'react';
import { indexGallery, labelCluster, loadClusters, rebuildClusters, type Cluster, type FaceBox, type IndexProgress } from '@/lib/face';
import { Link } from 'react-router-dom';
import { Download, ExternalLink, ImagePlus, Images, Inbox, Loader2, QrCode, ScanFace, Users, Video } from 'lucide-react';
import { useRows, useSettings } from '@/hooks/useData';
import { save, saveSettings, remove } from '@/lib/db';
import { uploadFile } from '@/lib/storage';
import { fmtDate } from '@/lib/format';
import type { Booking, Gallery, MediaItem, SiteSettings, Subscriber } from '@/lib/types';
import { FieldInput, type Field } from './fields';
import { ResourceManager, IconBtn, patchRow } from './ResourceManager';
import { PageTitle } from '../OsLayout';
import { useToast } from './toast';

export function CmsOverview() {
  const { rows: bookings } = useRows('bookings');
  const tiles: [string, number, string, string][] = [
    ['Services', useRows('services').rows.length, '/os/website/services', 'Home page tiles · Services page'],
    ['Projects', useRows('projects_public').rows.length, '/os/website/projects', 'Selected work · Our Work'],
    ['Partners', useRows('partners').rows.length, '/os/website/partners', 'Home page · About'],
    ['Testimonials', useRows('testimonials').rows.length, '/os/website/testimonials', 'Home page'],
    ['Galleries', useRows('galleries').rows.length, '/os/website/galleries', 'Find my photos · /g/ links'],
    ['Bookings', bookings.length, '/os/website/bookings', 'Booking & contact forms'],
  ];
  return (
    <>
      <PageTitle tag="WEBSITE CMS" title="Overview" sub="Everything here changes something on the public website. Site settings holds the words, pictures and contact details.">
        <a href="/" target="_blank" rel="noreferrer" className="btn-outline"><ExternalLink size={16} />Open website</a>
      </PageTitle>
      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        {tiles.map(([l, n, to, where]) => (
          <Link key={l} to={to} className="card min-w-0 p-4 text-basil-ink no-underline hover:shadow-card">
            <div className="font-display text-3xl font-extrabold">{n}</div>
            <div className="text-sm font-bold">{l}</div>
            <div className="mt-0.5 text-xs text-basil-muted">{where}</div>
          </Link>
        ))}
      </div>
      <div className="card p-5">
        <div className="mb-3 flex items-center justify-between gap-3"><h2 className="m-0 text-lg font-extrabold">Recent bookings</h2><Link to="/os/website/bookings" className="shrink-0 text-sm font-bold">All bookings →</Link></div>
        <ul className="m-0 flex list-none flex-col divide-y divide-basil-line p-0">
          {bookings.slice(0, 6).map((b) => <li key={b.id} className="flex flex-wrap justify-between gap-2 py-3 text-sm"><span className="min-w-0 break-words"><b>{b.name}</b> · {b.service}</span><span className="min-w-0 break-words text-basil-muted">{b.contact} · {fmtDate(b.created_at)}</span></li>)}
          {!bookings.length && <li className="py-3 text-sm text-basil-muted">No bookings yet. They appear here as soon as someone sends the booking or contact form.</li>}
        </ul>
      </div>
    </>
  );
}

// Only settings the public website still reads. Older keys in the database (tagline, hero photos, stats, mission…)
// are no longer shown anywhere, so they are not offered here; saving never touches them.
const GROUPS: { title: string; note?: string; fields: Field[] }[] = [
  { title: 'Home page', fields: [
    { key: 'hero_video_url', label: 'Hero film', type: 'video', folder: 'hero', help: 'Plays muted behind the “Basil Media” headline at the top of the home page. Upload an MP4 or paste a YouTube link.' },
    { key: 'home_about_text', label: '“Stories that move Tanzania” text', type: 'textarea', help: 'The paragraph beside the team photo, under the hero.' },
    { key: 'hero_subtitle', label: 'Search & sharing description', type: 'text', wide: true, help: 'Not shown on the page: Google and WhatsApp/social link previews use it for the home page.' },
    { key: 'gallery_popup', label: 'New photos pop-up', type: 'boolean', help: 'When on, visitors see a small pop-up for a Photo Stories project (with a Pixieset link) added in the last 7 days. Off by default.' },
  ] },
  { title: 'Team photo & CEO', fields: [
    { key: 'about_image_url', label: 'Team photo', type: 'image', folder: 'site', help: 'Beside the text on the home page and at the top of the About page.' },
    { key: 'ceo_photo_url', label: 'CEO photo', type: 'image', folder: 'site', help: 'With the quote near the bottom of the home page.' },
    { key: 'ceo_name', label: 'CEO name', type: 'text' },
    { key: 'ceo_title', label: 'CEO title', type: 'text' },
    { key: 'ceo_message', label: 'CEO quote', type: 'textarea', help: 'Only the first sentence is shown. Leave empty to use the standard quote.' },
  ] },
  { title: 'About page', fields: [
    { key: 'company_profile_url', label: 'Company profile (PDF)', type: 'file', folder: 'documents', help: 'Adds a “Download company profile” button on the About page. Leave empty to hide it.' },
  ] },
  { title: 'Contact & bookings', fields: [
    { key: 'whatsapp', label: 'WhatsApp number', type: 'text', help: 'International format, e.g. +255712345678. Bookings are sent here and the green chat button opens it. If empty, the phone number is used.' },
    { key: 'phone', label: 'Phone', type: 'text', help: 'Contact page and footer.' },
    { key: 'contact_email', label: 'Email', type: 'text', help: 'Contact page, footer and the privacy pages.' },
    { key: 'address', label: 'Office address', type: 'text', wide: true, help: 'Contact page and footer; the map and “Directions” link are placed from it.' },
    { key: 'office_hours', label: 'Office hours', type: 'text', wide: true, help: 'Contact page and footer. Leave empty to hide.' },
  ] },
  { title: 'Header & footer', fields: [
    { key: 'logo_url', label: 'Logo', type: 'image', folder: 'brand', help: 'Top-left of every page. A square SVG or transparent PNG works best.' },
    { key: 'footer_about', label: 'Footer text', type: 'textarea', help: 'The short line under the logo in the footer.' },
  ] },
];
const EDITED_KEYS = GROUPS.flatMap((g) => g.fields.map((f) => f.key));
const SOCIALS = [['instagram', 'Instagram'], ['youtube', 'YouTube'], ['facebook', 'Facebook'], ['linkedin', 'LinkedIn'], ['tiktok', 'TikTok'], ['x', 'X (Twitter)']] as const;

export function SettingsCms() {
  const live = useSettings();
  const [d, setD] = useState<SiteSettings>(live);
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  useEffect(() => setD(live), [live]);
  const commit = async () => {
    setBusy(true);
    try {
      // Save only what this page edits (plus social links), so older keys are never overwritten.
      const patch = Object.fromEntries(EDITED_KEYS.map((k) => [k, (d as unknown as Record<string, unknown>)[k]]));
      await saveSettings({ ...patch, socials: d.socials } as Partial<SiteSettings>);
      toast('Settings saved ✓');
    } catch (e) {
      toast((e as Error).message, 'error');
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <PageTitle tag="WEBSITE · SETTINGS" title="Site settings" sub="Words, pictures, contact details and social links used across the public website.">
        <button type="button" onClick={commit} disabled={busy} className="btn-primary">{busy && <Loader2 size={16} className="animate-spin" />}Save all</button>
      </PageTitle>
      <div className="flex flex-col gap-5">
        {GROUPS.map((g) => (
          <section key={g.title} className="card p-5">
            <h2 className="m-0 mb-4 text-lg font-extrabold">{g.title}</h2>
            <div className="grid gap-4 md:grid-cols-2">
              {g.fields.map((f) => (
                <div key={f.key} className={`flex flex-col gap-1.5 ${f.wide || ['textarea', 'image', 'images', 'video', 'file'].includes(f.type) ? 'md:col-span-2' : ''}`}>
                  <span className="text-sm font-bold text-[#33465F]">{f.label}</span>
                  <FieldInput f={f} value={(d as unknown as Record<string, unknown>)[f.key]} onChange={(v) => setD({ ...d, [f.key]: v })} />
                  {f.help && <span className="text-xs text-basil-muted">{f.help}</span>}
                </div>
              ))}
            </div>
          </section>
        ))}
        <section className="card p-5">
          <h2 className="m-0 mb-4 text-lg font-extrabold">Social media</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {SOCIALS.map(([k, label]) => (
              <label key={k} className="flex flex-col gap-1.5 text-sm font-bold text-[#33465F]">{label}
                <input className="h-11 rounded-xl border border-basil-edge px-3 font-normal" value={d.socials?.[k] ?? ''} onChange={(e) => setD({ ...d, socials: { ...d.socials, [k]: e.target.value } })} placeholder={`https://${k === 'x' ? 'x' : k}.com/basilmedia`} />
              </label>
            ))}
          </div>
          <p className="mb-0 mt-3 text-xs text-basil-muted">Icons in the footer and on the Contact page. Instagram also appears in the chat button and Instagram/YouTube under Our Work. Leave a link empty to hide that icon.</p>
        </section>
        <button type="button" onClick={commit} disabled={busy} className="btn-primary self-start">{busy && <Loader2 size={16} className="animate-spin" />}Save all</button>
      </div>
    </>
  );
}

const STATUSES: Booking['status'][] = ['new', 'contacted', 'won', 'lost', 'archived'];
export function BookingsCms() {
  const { rows } = useRows('bookings');
  const [filter, setFilter] = useState<string>('all');
  const toast = useToast();
  const shown = rows.filter((b) => filter === 'all' || b.status === filter);
  return (
    <>
      <PageTitle tag="WEBSITE · INBOX" title="Bookings & enquiries" sub="Everything sent through the booking form, the contact form and gallery photo selections.">
        <button type="button" className="btn-outline" onClick={() => downloadCsv('bookings.csv', rows as unknown as Record<string, unknown>[])}><Download size={16} />Export CSV</button>
      </PageTitle>
      <div className="mb-4 flex flex-wrap gap-1.5">
        {['all', ...STATUSES].map((s) => <button key={s} type="button" aria-pressed={filter === s} onClick={() => setFilter(s)} className={`rounded-full px-3.5 py-2 text-sm font-semibold capitalize ${filter === s ? 'border-0 bg-basil text-white' : 'border border-basil-edge bg-white text-basil-deep'}`}>{s} <span className="opacity-60">{s === 'all' ? rows.length : rows.filter((b) => b.status === s).length}</span></button>)}
      </div>
      <ul className="m-0 flex list-none flex-col gap-2 p-0">
        {shown.map((b) => (
          <li key={b.id} className="flex flex-wrap items-start gap-3 rounded-2xl border border-basil-line bg-white p-4">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-basil-ice text-basil"><Inbox size={18} /></span>
            <div className="min-w-0 flex-[1_1_260px]">
              <div className="font-bold">{b.name} <span className="font-normal text-basil-muted">· {b.service}</span></div>
              <div className="text-sm"><a href={b.contact.includes('@') ? `mailto:${b.contact}` : `tel:${b.contact}`}>{b.contact}</a> · {b.source}{b.preferred_date ? ` · wants ${fmtDate(b.preferred_date)}` : ''} · received {fmtDate(b.created_at)}</div>
              {b.message && <p className="mb-0 mt-1.5 whitespace-pre-line text-sm text-basil-muted">{b.message}</p>}
            </div>
            <label className="sr-only" htmlFor={`st-${b.id}`}>Status</label>
            <select id={`st-${b.id}`} value={b.status} onChange={(e) => patchRow('bookings', b, { status: e.target.value }).then(() => toast('Status updated'), (er: Error) => toast(er.message, 'error'))} className="h-10 rounded-xl border border-basil-edge bg-white px-2 text-sm capitalize">
              {STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
            <IconBtn label="Delete" danger onClick={() => confirm('Delete this booking?') && remove('bookings', b.id).catch((er: Error) => toast(er.message, 'error'))}>✕</IconBtn>
          </li>
        ))}
        {!shown.length && <li className="rounded-2xl border border-dashed border-basil-edge bg-white p-10 text-center text-basil-muted">No bookings here yet.</li>}
      </ul>
    </>
  );
}

export function SubscribersCms() {
  const { rows } = useRows('subscribers');
  const toast = useToast();
  const set = (s: Subscriber, status: Subscriber['status']) => patchRow('subscribers', s, { status }).then(() => toast('Updated'), (e: Error) => toast(e.message, 'error'));
  return (
    <>
      <PageTitle tag="WEBSITE · INBOX" title="Subscribers" sub={`${rows.length} people · ${rows.filter((r) => r.status === 'active').length} active`}>
        <button type="button" className="btn-outline" onClick={() => downloadCsv('subscribers.csv', rows as unknown as Record<string, unknown>[])}><Download size={16} />Export CSV</button>
      </PageTitle>
      <div className="overflow-x-auto rounded-2xl border border-basil-line bg-white">
        <table className="w-full min-w-[760px] border-collapse text-sm">
          <thead className="bg-basil-mist text-left text-xs uppercase tracking-wider text-basil-muted"><tr>{['Name', 'Specialties', 'Region', 'Contact', 'Channel', 'Joined', 'Status'].map((h) => <th key={h} className="p-3">{h}</th>)}</tr></thead>
          <tbody>
            {rows.map((s) => (
              <tr key={s.id} className="border-t border-basil-line">
                <td className="p-3 font-bold">{s.title} {s.full_name || '—'}<div className="text-xs font-normal text-basil-muted">{s.institution}</div></td>
                <td className="p-3">{s.specialties?.join(', ')}</td>
                <td className="p-3">{s.region}</td>
                <td className="p-3">{s.phone || s.email}</td>
                <td className="p-3 uppercase">{s.channel} · {s.language}</td>
                <td className="p-3">{fmtDate(s.created_at)}</td>
                <td className="p-3">
                  <select aria-label="Status" value={s.status} onChange={(e) => set(s, e.target.value as Subscriber['status'])} className="h-9 rounded-lg border border-basil-edge bg-white px-2">
                    {['pending', 'active', 'paused', 'unsubscribed'].map((x) => <option key={x}>{x}</option>)}
                  </select>
                </td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={7} className="p-10 text-center text-basil-muted"><Users className="mx-auto mb-2 text-basil-edge" />No subscribers yet. Share the <a href="/subscribe">/subscribe</a> page or its QR code at your next event.</td></tr>}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs text-basil-muted">Personal data is handled under the Tanzania Personal Data Protection Act, 2022. Please have a lawyer confirm the final consent wording.</p>
    </>
  );
}

export function GalleriesCms() {
  const [managing, setManaging] = useState<Gallery | null>(null);
  if (managing) return <GalleryMedia g={managing} onBack={() => setManaging(null)} />;
  return (
    <ResourceManager
      table="galleries" tag="WEBSITE · GALLERIES" title="Galleries" sub="Client and event photo galleries at /g/your-link. Published, open galleries are also listed on Find my photos (/find-me)." publishable
      fields={[
        { key: 'title', label: 'Title', type: 'text', required: true },
        { key: 'slug', label: 'Link (/g/…)', type: 'text', required: true, help: 'Lower case and dashes, e.g. health-summit-2026' },
        { key: 'client_name', label: 'Client', type: 'text' },
        { key: 'event_date', label: 'Event date', type: 'date' },
        { key: 'location', label: 'Location', type: 'text' },
        { key: 'expires_on', label: 'Open until', type: 'date' },
        { key: 'access_mode', label: 'Access', type: 'select', options: ['public', 'link', 'pin'] },
        { key: 'pin', label: 'New PIN (for PIN access)', type: 'text', help: 'Stored encrypted and never shown again. Leave blank to keep the current PIN.' },
        { key: 'selection_limit', label: 'Album selection limit (0 = off)', type: 'number' },
        { key: 'allow_downloads', label: 'Allow downloads', type: 'boolean' },
        { key: 'face_search_enabled', label: 'Find Me (face search)', type: 'boolean', help: 'Off by default. Never for children or schools without the organiser’s written consent.' },
        { key: 'published', label: 'Published', type: 'boolean' },
        { key: 'collections', label: 'Collections', type: 'list' },
        { key: 'cover_url', label: 'Cover picture', type: 'image', folder: 'galleries' },
      ]}
      blank={() => ({ title: '', slug: '', client_name: '', event_date: new Date().toISOString().slice(0, 10), location: 'Dar es Salaam', cover_url: '', collections: ['Highlights'], access_mode: 'link' as const, pin: '', expires_on: new Date(Date.now() + 90 * 864e5).toISOString().slice(0, 10), allow_downloads: true, selection_limit: 0, face_search_enabled: false, published: true })}
      summary={(r) => [r.title, `/g/${r.slug} · ${r.access_mode} · open until ${fmtDate(r.expires_on)}`]}
      thumb={(r) => r.cover_url}
      extraActions={(r) => (
        <div className="flex gap-1">
          <button type="button" onClick={() => setManaging(r)} className="btn-outline h-9 min-h-0 px-3 text-sm"><Images size={15} />Photos</button>
          <a href={`https://api.qrserver.com/v1/create-qr-code/?size=1200x1200&margin=20&data=${encodeURIComponent(`${location.origin}/g/${r.slug}`)}`} target="_blank" rel="noreferrer" className="flex h-9 w-9 items-center justify-center rounded-lg border border-basil-line text-basil-deep" aria-label="QR code poster" title="QR code"><QrCode size={16} /></a>
        </div>
      )}
    />
  );
}

function GalleryMedia({ g, onBack }: { g: Gallery; onBack: () => void }) {
  const { rows } = useRows('media_items', { eq: { gallery_id: g.id } });
  const [collection, setCollection] = useState(g.collections[0] ?? '');
  const [queue, setQueue] = useState<{ name: string; pct: number; err?: string }[]>([]);
  const ref = useRef<HTMLInputElement>(null);
  const toast = useToast();

  const uploadAll = async (files: FileList | null) => {
    if (!files?.length) return;
    const list = Array.from(files);
    setQueue(list.map((f) => ({ name: f.name, pct: 0 })));
    let order = Math.max(0, ...rows.map((r) => r.sort_order));
    let i = 0;
    // Three uploads at a time keeps weak connections stable.
    const worker = async () => {
      while (i < list.length) {
        const idx = i++;
        const f = list[idx];
        try {
          const url = await uploadFile(f, `galleries/${g.slug}`, (pct) => setQueue((q) => q.map((x, j) => (j === idx ? { ...x, pct } : x))));
          await save('media_items', { gallery_id: g.id, kind: f.type.startsWith('video/') ? 'video' : 'photo', url, thumb_url: '', collection, caption: f.name.replace(/\.[^.]+$/, ''), sort_order: ++order });
          setQueue((q) => q.map((x, j) => (j === idx ? { ...x, pct: 100 } : x)));
        } catch (e) {
          setQueue((q) => q.map((x, j) => (j === idx ? { ...x, err: (e as Error).message } : x)));
        }
      }
    };
    await Promise.all([worker(), worker(), worker()]);
    toast(`${list.length} file(s) processed`);
  };

  return (
    <>
      <PageTitle tag="WEBSITE · GALLERY PHOTOS" title={g.title} sub={`${rows.length} items · /g/${g.slug}`}>
        <div className="flex gap-2">
          <button type="button" className="btn-outline" onClick={onBack}>← All galleries</button>
          <a className="btn-outline" href={`/g/${g.slug}`} target="_blank" rel="noreferrer"><ExternalLink size={16} />View</a>
        </div>
      </PageTitle>
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => (e.preventDefault(), uploadAll(e.dataTransfer.files))}
        className="mb-5 flex flex-col items-center gap-3 rounded-3xl border-2 border-dashed border-basil-edge bg-white p-8 text-center"
      >
        <ImagePlus size={36} className="text-basil" />
        <b>Drag photos and videos here, or choose files</b>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <label className="text-sm font-bold text-[#33465F]">Into collection{' '}
            <select value={collection} onChange={(e) => setCollection(e.target.value)} className="h-10 rounded-xl border border-basil-edge bg-white px-2">{g.collections.map((c) => <option key={c}>{c}</option>)}</select>
          </label>
          <input ref={ref} type="file" multiple accept="image/*,video/*" className="hidden" onChange={(e) => uploadAll(e.target.files)} />
          <button type="button" className="btn-primary" onClick={() => ref.current?.click()}>Choose files</button>
        </div>
      </div>
      {queue.length > 0 && (
        <ul className="mb-5 grid list-none gap-1.5 p-0 sm:grid-cols-2">
          {queue.map((q, i) => (
            <li key={i} className="rounded-xl bg-white p-2.5 text-xs">
              <div className="flex justify-between gap-2"><span className="truncate">{q.name}</span><span className={q.err ? 'text-red-700' : 'text-basil-muted'}>{q.err ? 'failed' : `${q.pct}%`}</span></div>
              <div className="mt-1 h-1 rounded bg-basil-line"><div className={`h-1 rounded ${q.err ? 'bg-red-600' : 'bg-basil'}`} style={{ width: `${q.err ? 100 : q.pct}%` }} /></div>
              {q.err && <div className="mt-1 text-red-700">{q.err}</div>}
            </li>
          ))}
        </ul>
      )}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
        {rows.map((m) => (
          <div key={m.id} className="overflow-hidden rounded-2xl border border-basil-line bg-white">
            <div className="flex aspect-square items-center justify-center bg-gradient-to-br from-basil-bright to-basil-deep">
              {m.url ? (m.kind === 'video' ? <Video className="text-white" /> : <img src={m.url} alt={m.caption} loading="lazy" className="h-full w-full object-cover" />) : <span className="text-xs text-white/70">placeholder</span>}
            </div>
            <div className="flex flex-col gap-1.5 p-2">
              <select aria-label="Collection" value={m.collection} onChange={(e) => patchRow('media_items', m, { collection: e.target.value }).catch((er: Error) => toast(er.message, 'error'))} className="h-8 rounded-lg border border-basil-edge bg-white px-1 text-xs">{g.collections.map((c) => <option key={c}>{c}</option>)}</select>
              <div className="flex gap-1">
                <button type="button" onClick={() => patchRow('galleries', g, { cover_url: m.url, pin: '' }).then(() => toast('Cover set'), (er: Error) => toast(er.message, 'error'))} disabled={!m.url} className="h-8 flex-1 rounded-lg border border-basil-edge bg-white text-xs font-bold text-basil-deep disabled:opacity-40">Set cover</button>
                <IconBtn label="Delete" danger onClick={() => confirm('Delete this item?') && remove('media_items', m.id).catch((er: Error) => toast(er.message, 'error'))}>✕</IconBtn>
              </div>
            </div>
          </div>
        ))}
      </div>
      <FacePanel g={g} rows={rows} />
    </>
  );
}

function downloadCsv(name: string, rows: Record<string, unknown>[]) {
  if (!rows.length) return;
  const keys = Object.keys(rows[0]);
  const esc = (v: unknown) => `"${String(Array.isArray(v) ? v.join('; ') : v ?? '').replace(/"/g, '""')}"`;
  const csv = [keys.join(','), ...rows.map((r) => keys.map((k) => esc(r[k])).join(','))].join('\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
  a.download = name;
  a.click();
  URL.revokeObjectURL(a.href);
}

function FacePanel({ g, rows }: { g: Gallery; rows: MediaItem[] }) {
  const [prog, setProg] = useState<IndexProgress | null>(null);
  const [running, setRunning] = useState(false);
  const [people, setPeople] = useState<Cluster[] | null>(null);
  const toast = useToast();
  const byId = new Map(rows.map((m) => [m.id, m]));
  const run = async () => {
    if (!confirm('Index faces in this gallery? Only do this with the organiser’s consent — never for children or schools without written consent from the organiser and parents.')) return;
    setRunning(true);
    try {
      const p = await indexGallery(g, rows, setProg);
      toast(`${p.faces} face(s) found in ${p.done} photo(s)${p.failed ? `, ${p.failed} failed` : ''}`);
    } catch (e) {
      toast((e as Error).message);
    } finally {
      setRunning(false);
    }
  };
  const showPeople = async (rebuild: boolean) => {
    try { setPeople(await (rebuild ? rebuildClusters(g.id) : loadClusters(g.id))); } catch (e) { toast((e as Error).message); }
  };
  const crop = (b: FaceBox) => {
    const S = 72, iw = S / Math.max(b.w, 0.01), ih = iw / (b.ar || 1);
    return { width: iw, height: ih, left: -b.x * iw, top: -b.y * ih };
  };
  return (
    <div className="mb-5 rounded-3xl border border-basil-line bg-white p-4">
      <div className="flex flex-wrap items-center gap-2">
        <ScanFace size={20} className="text-basil" />
        <b className="mr-auto">Find Me · Bermi AI</b>
        <button type="button" className="btn-primary" disabled={running || !g.face_search_enabled} onClick={run}>{running ? <Loader2 size={16} className="animate-spin" /> : <ScanFace size={16} />}Index faces</button>
        <button type="button" className="btn-outline" disabled={running} onClick={() => showPeople(!people)}><Users size={16} />{people ? 'Re-group people' : 'People'}</button>
      </div>
      {!g.face_search_enabled && <p className="mb-0 mt-2 text-xs text-amber-800">Turn on “Find Me (face search)” for this gallery first. Never for children or schools without the organiser’s written consent.</p>}
      {prog && (
        <div className="mt-3 text-xs text-basil-muted">
          {prog.done}/{prog.total} new photos · {prog.faces} faces · {prog.skipped} already indexed{prog.failed ? ` · ${prog.failed} failed (check the photo allows cross-origin loading)` : ''}
          <div className="mt-1 h-1 rounded bg-basil-line"><div className="h-1 rounded bg-basil" style={{ width: `${prog.total ? (prog.done / prog.total) * 100 : 100}%` }} /></div>
        </div>
      )}
      {people && (
        <div className="mt-4">
          <p className="mb-2 mt-0 text-xs text-basil-muted">Internal only — groups of similar faces. Labels are never shown to visitors.</p>
          {!people.length && <p className="m-0 text-sm text-basil-muted">No faces indexed yet.</p>}
          <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-4 lg:grid-cols-6">
            {people.map((c) => {
              const m = byId.get(c.cover.media_id);
              return (
                <li key={c.id} className="flex flex-col items-center gap-1.5 rounded-2xl border border-basil-line p-2 text-center">
                  <div className="relative h-[72px] w-[72px] overflow-hidden rounded-full bg-basil-line">
                    {m?.url && <img src={m.url} alt="" className="absolute max-w-none" style={crop(c.cover.box)} />}
                  </div>
                  <span className="text-xs text-basil-muted">{c.size} photo{c.size === 1 ? '' : 's'}</span>
                  <input aria-label="Person label" defaultValue={c.label ?? ''} placeholder="Name (internal)" onBlur={(e) => e.target.value !== (c.label ?? '') && labelCluster(c.id, e.target.value).then(() => toast('Label saved'), (er: Error) => toast(er.message))} className="h-9 w-full rounded-lg border border-basil-edge px-2 text-xs" />
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
