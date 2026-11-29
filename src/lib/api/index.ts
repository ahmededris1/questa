import { isCloud } from '@/lib/supabase';
import { cloudApi } from './cloud';
import { localApi } from './local';

/** Supabase when it's configured, otherwise the on-device demo. */
export const api = isCloud ? cloudApi : localApi;
export { DEMO } from './local';
