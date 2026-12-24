import type { World } from '../world/world';

/** The 3D world registers itself here once it is running. */
export const stage: { world: World | null } = { world: null };
