import { postShift } from '@/server/controllers/scores';
import { preflight, route } from '@/server/lib/http';

export const POST = route(postShift);
export const OPTIONS = preflight;
