// Website portal on the phone: the CMS inbox (bookings, subscribers) and the news page. Pages, photos and settings
// are edited on the desktop (/os/website).
import { Globe2, Inbox, Newspaper, Users } from 'lucide-react';
import type { PhoneRoleApp } from '@/os/modules/types';
import { BookingsCms, CmsOverview, SubscribersCms } from '@/os/cms/pages';
import { NewsCms } from '@/os/cms/resources';

export const app: PhoneRoleApp = {
  title: 'Website',
  accent: '#0A2F5C',
  tabs: [
    { key: 'home', label: 'Website', icon: Globe2, element: <CmsOverview /> },
    { key: 'bookings', label: 'Bookings', icon: Inbox, element: <BookingsCms /> },
    { key: 'news', label: 'News', icon: Newspaper, element: <NewsCms /> },
    { key: 'subscribers', label: 'Subscribers', icon: Users, element: <SubscribersCms /> },
  ],
};
