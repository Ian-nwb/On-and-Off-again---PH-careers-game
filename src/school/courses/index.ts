import type { Course } from '../types';
import { cause } from './cause';
import { desk } from './desk';
import { people } from './people';
import { zero } from './zero';

/** In the order of the way from zero to job ready. */
export const COURSES: Course[] = [zero, desk, cause, people];
