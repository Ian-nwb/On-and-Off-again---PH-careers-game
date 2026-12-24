import { getHealth } from '@/server/controllers/scores';
import { route } from '@/server/lib/http';

export const dynamic = 'force-dynamic';
export const GET = route(getHealth);
