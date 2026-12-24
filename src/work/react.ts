import { transform } from 'sucrase';
import runtime from 'virtual:react-runtime';
import type { Compile } from './page';

/** Loaded only when somebody opens a React exercise: the compiler for JSX, and React itself. */
const compile: Compile = (code, file) => transform(code, { transforms: ['jsx', 'imports', ...(/\.tsx?$/.test(file) ? (['typescript'] as const) : [])], jsxRuntime: 'classic', production: true, filePath: file }).code;
export const tools = { runtime, compile };
