import { createHash } from 'node:crypto';

export const sha = (...parts: string[]) => createHash('sha256').update(parts.join('\n')).digest('hex');
