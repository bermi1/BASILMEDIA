import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

/** A desktop OS module: its routes under /os. The menus of the four portals live in src/os/nav.tsx. */
export interface OsModule {
  key: string;
  routes: { path: string; element: ReactNode }[];
}

/** A tab in a role's phone app (max 4 per role; the 5th slot is always "More"). */
export interface PhoneTab {
  key: string;
  label: string;
  icon: LucideIcon;
  element: ReactNode;
  /** Other ?tab= values that open this tab (links in older notifications). */
  aliases?: string[];
}
export interface PhoneExtra {
  key: string;
  label: string;
  icon: LucideIcon;
  element: ReactNode;
  sub?: string;
}
export interface PhoneRoleApp {
  title: string;
  /** Portal accent: Boss gold, GM & Finance blue, Website navy, Client teal. */
  accent: string;
  tabs: PhoneTab[];
  more?: PhoneExtra[];
}
