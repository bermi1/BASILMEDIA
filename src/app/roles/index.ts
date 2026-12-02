import type { AppRole } from '@/lib/types';
import type { PhoneRoleApp } from '@/os/modules/types';
import { app as boss } from './boss';
import { app as gm_cfo } from './gm_cfo';
import { app as growth } from './growth';
import { app as client } from './client';

/** One phone app per portal: Boss, GM & Finance, Website ('growth') and Client. */
export const PHONE_APPS: Partial<Record<AppRole, PhoneRoleApp>> = { boss, gm_cfo, growth, client };
