import { getStats } from '@/server/controllers/scores';
import { preflight, route } from '@/server/lib/http';

export const dynamic = 'force-dynamic';
export const GET = route(getStats);
export const OPTIONS = preflight;
