import { calendarModule } from './calendar';
import { financeModule } from './finance';
import { projectsModule } from './projects';
import { growthModule } from './growth';
import { clientModule } from './growth/client-pages';
import { esignModule } from './esign';
import { securityModule } from '../security/module';
import type { OsModule } from './types';

/** Routes of the four portals (Boss, GM & Finance, Website, Client). Menus: src/os/nav.tsx. */
export const MODULES: OsModule[] = [calendarModule, growthModule, clientModule, financeModule, projectsModule, esignModule, securityModule];
