import { calendarModule } from './calendar';
import { financeModule } from './finance';
import { projectsModule } from './projects';
import { storeModule } from './store';
import { bossModule, growthModule } from './growth';
import { audienceModule } from './audience';
import { esignModule } from './esign';
import { securityModule } from '../security/module';
import type { OsModule } from './types';

// bossModule first: the Boss's short menu (other roles never see it).
export const MODULES: OsModule[] = [bossModule, calendarModule, growthModule, audienceModule, financeModule, projectsModule, storeModule, esignModule, securityModule];
