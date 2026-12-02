// Field definitions for each website content type managed in the CMS.
import { ResourceManager } from './ResourceManager';
import { WORK_CATEGORIES, SECTORS } from '@/lib/types';
import { fmtDate } from '@/lib/format';
import { youtubeThumb } from '@/lib/video';

const ICONS = ['video', 'camera', 'mic', 'radio', 'sparkles', 'briefcase'] as const;
const today = () => new Date().toISOString().slice(0, 10);

export const ProjectsCms = () => (
  <ResourceManager
    table="projects_public" tag="WEBSITE · OUR WORK" title="Projects" sub="Films (with a video) play in “Selected work” on the home page and under Videos on Our Work. Photo Stories with a Pixieset link appear as photo galleries in both places. The order here is the order on the site." sortable publishable
    fields={[
      { key: 'title', label: 'Title', type: 'text', required: true },
      { key: 'client', label: 'Client', type: 'text' },
      { key: 'category', label: 'Category', type: 'select', options: WORK_CATEGORIES, help: 'Photo Stories show as photo galleries; every other category is a film.' },
      { key: 'image_url', label: 'Cover picture', type: 'image', folder: 'projects', help: 'Poster for films (YouTube links use their own thumbnail when empty). Photo galleries only show once they have a cover.' },
      { key: 'video_url', label: 'Video', type: 'video', folder: 'projects', help: 'Paste the YouTube link — it plays inside the page. Tall videos (YouTube Shorts) are detected automatically.' },
      { key: 'description', label: 'Description', type: 'textarea', help: 'Shown with the film on Our Work.' },
      { key: 'external_url', label: 'Photo gallery link (Pixieset) or other link', type: 'url', help: 'For photo work, paste the Pixieset gallery link — the card opens the gallery.' },
      { key: 'published', label: 'Published', type: 'boolean' },
    ]}
    blank={() => ({ title: '', client: '', category: 'Corporate' as const, image_url: '', video_url: '', description: '', external_url: '', featured: false, published: true })}
    summary={(r) => [r.title, [r.category, r.client, r.video_url ? 'video' : r.external_url ? 'gallery link' : ''].filter(Boolean).join(' · ')]}
    thumb={(r) => r.image_url || youtubeThumb(r.video_url)}
  />
);

export const ServicesCms = () => (
  <ResourceManager
    table="services" tag="WEBSITE · SERVICES" title="Services" sub="The first six published services are the photo tiles on the home page; all published services are listed on the Services page and in the booking form." sortable publishable
    fields={[
      { key: 'title', label: 'Title', type: 'text', required: true },
      { key: 'slug', label: 'Link name', type: 'text', required: true, help: 'Lower case and dashes, e.g. video-production (used in /services#video-production).' },
      { key: 'short', label: 'Short text', type: 'text', wide: true, help: 'One line on the Services page card.' },
      { key: 'description', label: 'Full description', type: 'textarea', help: 'Opens when a visitor taps the service on the Services page.' },
      { key: 'deliverables', label: 'Deliverables', type: 'list', help: 'Ticked list under the description.' },
      { key: 'icon', label: 'Icon (Services page card)', type: 'select', options: ICONS },
      { key: 'published', label: 'Published', type: 'boolean' },
      { key: 'image_url', label: 'Picture', type: 'image', folder: 'services', help: 'The photo tile on the home page (a built-in photo is used until one is uploaded). Also shown in the service details when there is no video.' },
      { key: 'video_url', label: 'Video (optional)', type: 'video', folder: 'services', help: 'Plays in the service details on the Services page instead of the picture.' },
    ]}
    blank={() => ({ title: '', slug: '', short: '', description: '', deliverables: [], icon: 'video', image_url: '', video_url: '', published: true })}
    summary={(r) => [r.title, r.short]}
    thumb={(r) => r.image_url || youtubeThumb(r.video_url)}
  />
);

export const PartnersCms = () => (
  <ResourceManager
    table="partners" tag="WEBSITE · PARTNERS" title="Partners" sub="Logos on the home page and the About page, in this order." sortable
    fields={[
      { key: 'name', label: 'Name', type: 'text', required: true },
      { key: 'logo_url', label: 'Logo', type: 'image', folder: 'partners', help: 'Transparent PNG or SVG looks best. Without a logo the name is shown.' },
    ]}
    blank={() => ({ name: '', logo_url: '' })}
    summary={(r) => [r.name, r.logo_url ? 'Logo uploaded' : 'Text only']}
    thumb={(r) => r.logo_url}
  />
);


export const TestimonialsCms = () => (
  <ResourceManager
    table="testimonials" tag="WEBSITE · HOME" title="Testimonials" sub="“Words from our partners” on the home page: the first four published, in this order. Only the company and the quote are shown." sortable publishable
    fields={[
      { key: 'company', label: 'Company', type: 'text', required: true },
      { key: 'quote', label: 'Quote', type: 'textarea', required: true },
      { key: 'person_name', label: 'Person (internal only, never shown)', type: 'text' },
      { key: 'published', label: 'Published', type: 'boolean' },
    ]}
    blank={() => ({ company: '', quote: '', rating: 5, person_name: '', published: true })}
    summary={(r) => [r.company, r.quote]}
  />
);

export const NewsCms = () => (
  <ResourceManager
    table="news_stories" tag="WEBSITE · NEWS PAGE" title="Basil Media stories" sub="Your own stories under “From Basil Media” on the News page (/health-news), each with its own page. The live news feed above them is collected automatically and is not edited here. Nothing goes live until it is published." publishable
    fields={[
      { key: 'title', label: 'Headline', type: 'text', required: true, wide: true },
      { key: 'dek', label: 'Summary line', type: 'text', wide: true },
      { key: 'tag', label: 'Topic', type: 'select', options: ['Policy', 'Regulation', 'Research', 'Facilities', 'Events', 'Alert', 'Opportunities'] },
      { key: 'sector', label: 'Sector', type: 'select', options: SECTORS },
      { key: 'published_at', label: 'Publish date', type: 'date' },
      { key: 'read_minutes', label: 'Read time (minutes)', type: 'number' },
      { key: 'featured', label: 'Featured (large card first)', type: 'boolean' },
      { key: 'published', label: 'Published', type: 'boolean' },
      { key: 'image_url', label: 'Picture', type: 'image', folder: 'news' },
      { key: 'body', label: 'Story', type: 'textarea' },
    ]}
    blank={() => ({ title: '', dek: '', body: '', tag: 'Policy', sector: 'Health', image_url: '', read_minutes: 3, featured: false, published: false, published_at: today() })}
    summary={(r) => [r.title, `${r.tag} · ${fmtDate(r.published_at)}${r.featured ? ' · ★ featured' : ''}`]}
    thumb={(r) => r.image_url}
  />
);

export const OpportunitiesCms = () => (
  <ResourceManager
    table="opportunities" tag="WEBSITE · NEWS PAGE" title="Opportunities" sub="The Opportunities board on the News page, under the Youth & Opportunities and Capital & Business tabs." publishable
    fields={[
      { key: 'title', label: 'Title', type: 'text', required: true },
      { key: 'org', label: 'Organisation', type: 'text' },
      { key: 'location', label: 'Location', type: 'text' },
      { key: 'kind', label: 'Type', type: 'select', options: ['Job', 'Fellowship', 'Scholarship', 'Call for abstracts'] },
      { key: 'closes_on', label: 'Closing date', type: 'date' },
      { key: 'link', label: 'Apply link', type: 'url' },
      { key: 'published', label: 'Published', type: 'boolean' },
    ]}
    blank={() => ({ title: '', org: '', location: '', kind: 'Job' as const, closes_on: today(), link: '', published: true })}
    summary={(r) => [r.title, `${r.kind} · ${r.org} · closes ${fmtDate(r.closes_on)}`]}
  />
);

export const EventsCms = () => (
  <ResourceManager
    table="events" tag="WEBSITE · NEWS PAGE" title="Events & CPD" sub="“Upcoming health events” on the News page (Health tab). Only Health-sector events from today onwards are shown; past events drop off by themselves." publishable
    fields={[
      { key: 'title', label: 'Event', type: 'text', required: true },
      { key: 'venue', label: 'Venue', type: 'text' },
      { key: 'starts_on', label: 'Date', type: 'date' },
      { key: 'cpd', label: 'CPD points', type: 'text' },
      { key: 'sector', label: 'Sector', type: 'select', options: SECTORS, help: 'Only Health events appear on the website.' },
      { key: 'link', label: 'Event website', type: 'url', help: 'The “Visit site” link.' },
      { key: 'published', label: 'Published', type: 'boolean' },
    ]}
    blank={() => ({ title: '', venue: '', starts_on: today(), cpd: '', sector: 'Health', link: '', published: true })}
    summary={(r) => [r.title, `${fmtDate(r.starts_on)} · ${r.venue}`]}
  />
);
