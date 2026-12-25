import type { Course } from '../types';
import { job } from '../../careers/shared/job';
import { accounts } from './accounts';
import { cause } from './cause';
import { cloud } from './cloud';
import { deep } from './deep';
import { desk } from './desk';
import { hardware } from './hardware';
import { hired } from './hired';
import { net } from './net';
import { ops } from './ops';
import { people } from './people';
import { security } from './security';
import { care, serve, setup, wire } from './setup';
import { shell } from './shell';
import { windows } from './windows';
import { zero } from './zero';

/** In the order of the way from zero to job ready, and one for the time after that. */
export const COURSES: Course[] = [zero, desk, cause, people, windows, net, shell, hardware, setup, accounts, cloud, security, wire, serve, ops, care, hired, job, deep];
