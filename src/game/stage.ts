import type { PartId, SpotId, WireId } from '../world/pc';
import type { World } from '../world/world';

/** The 3D world, once it is loaded, and who wants to know about taps on the PC. */
export const stage: { world: World | null; onPc: ((hit: { spot?: SpotId; part?: PartId | WireId }) => void) | null } = { world: null, onPc: null };
