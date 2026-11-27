// Upcoming health events (added by an admin in Website CMS → Events) — each links to the event's own site.
import { CalendarPlus, ExternalLink, MapPin } from 'lucide-react';
import { useRows } from '@/hooks/useData';

function ics(title: string, date: string, where: string) {
  const d = date.replace(/-/g, '');
  const body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Basil Media//Health Events//EN', 'BEGIN:VEVENT', `UID:${d}-${title.length}@basilmedia`, `DTSTART;VALUE=DATE:${d}`, `SUMMARY:${title}`, `LOCATION:${where}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  return `data:text/calendar;charset=utf-8,${encodeURIComponent(body)}`;
}

export function UpcomingHealthEvents() {
  const { rows } = useRows('events', { publishedOnly: true });
  const today = new Date().toISOString().slice(0, 10);
  const list = rows.filter((e) => e.starts_on >= today && (e.sector || 'Health') === 'Health').sort((a, b) => a.starts_on.localeCompare(b.starts_on));
  return (
    <section aria-labelledby="ev-h">
      <h2 id="ev-h" className="m-0 mb-6 text-[28px] sm:text-[34px]">Upcoming health events</h2>
      {!list.length ? (
        <p className="m-0 rounded-2xl bg-basil-mist p-4 text-sm text-basil-muted">New conferences and CPD events appear here as soon as they are announced.</p>
      ) : (
        <ul className="m-0 grid list-none gap-3 p-0 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((e) => {
            const d = new Date(e.starts_on + 'T00:00:00');
            return (
              <li key={e.id} className="flex min-w-0 gap-4 border-t border-basil-line py-4">
                <span className="flex w-12 shrink-0 flex-col items-center justify-start text-basil-ink">
                  <b className="font-display text-[28px] !font-normal leading-none">{d.getDate()}</b>
                  <span className="mt-1 text-[11px] uppercase tracking-[0.12em] text-basil-muted">{d.toLocaleDateString('en-GB', { month: 'short' })}</span>
                </span>
                <span className="min-w-0 flex-1">
                  <b className="line-clamp-2 block text-[15px] font-medium leading-snug">{e.title}</b>
                  {e.venue && <span className="mt-0.5 flex min-w-0 items-center gap-1 text-[12px] text-basil-muted"><MapPin size={12} className="shrink-0" /><span className="truncate">{e.venue}</span></span>}
                  {e.cpd && <span className="mt-1 inline-block text-[12px] text-basil-muted">CPD · {e.cpd}</span>}
                  <span className="mt-2 flex flex-wrap gap-4 text-[13px] font-medium">
                    {e.link && <a href={e.link} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 no-underline">Visit site <ExternalLink size={13} /></a>}
                    <a href={ics(e.title, e.starts_on, e.venue)} download={`${e.title.slice(0, 40)}.ics`} className="inline-flex items-center gap-1 text-basil-muted no-underline hover:text-basil"><CalendarPlus size={14} />Add to calendar</a>
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
