// Shared calendar module (/os/calendar): one company calendar for the Boss and the GM & Finance portal.
import type { OsModule } from '../types';
import { CalendarApp } from './CalendarApp';

export { CalendarApp, CalendarPhone } from './CalendarApp';
export type { CalendarAppProps, CalView } from './CalendarApp';

export const calendarModule: OsModule = {
  key: 'calendar',
  routes: [{ path: 'calendar', element: <CalendarApp /> }],
};
