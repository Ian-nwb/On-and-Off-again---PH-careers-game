import type { Course } from '../../school/types';

/** The same course, only earlier or later on the way. */
export const at = (c: Course, stage: number): Course => ({ ...c, stage });
