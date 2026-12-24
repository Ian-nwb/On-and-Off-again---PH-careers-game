import { hash } from '../game/engine/rng';

/** Enough of Git to learn the ten commands that everybody uses, and to get out of trouble. */
type Tree = Record<string, string>;
export interface Commit {
  id: string;
  msg: string;
  who: string;
  parents: string[];
  tree: Tree;
}
export interface Repo {
  ready: boolean;
  branch: string;
  heads: Record<string, string | null>;
  commits: Record<string, Commit>;
  work: Tree;
  index: Tree;
  /** Branches on the server, and what we knew about them last time. */
  origin: Record<string, string> | null;
  seen: Record<string, string>;
  stash: { work: Tree; index: Tree }[];
  merging: { theirs: string; name: string; files: string[] } | null;
  ignore: string[];
}
export interface GitRun {
  repo: Repo;
  out: string[];
  clear?: boolean;
}

export const emptyRepo = (files: Tree = {}): Repo => ({ ready: false, branch: 'main', heads: { main: null }, commits: {}, work: { ...files }, index: {}, origin: null, seen: {}, stash: [], merging: null, ignore: [] });

const same = (a: Tree, b: Tree) => {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  return [...keys].every((k) => a[k] === b[k]);
};
export const head = (r: Repo): Commit | null => (r.heads[r.branch] ? r.commits[r.heads[r.branch]!]! : null);
const treeOf = (r: Repo): Tree => head(r)?.tree ?? {};

function put(r: Repo, msg: string, tree: Tree, parents: string[], who = 'You'): [Repo, Commit] {
  const id = (hash(`${msg}${JSON.stringify(tree)}${parents.join()}${Object.keys(r.commits).length}`).toString(16) + '0000000').slice(0, 7);
  const c: Commit = { id, msg, who, parents, tree: { ...tree } };
  return [{ ...r, commits: { ...r.commits, [id]: c } }, c];
}
/** For setting up an exercise: a commit on the current branch. */
export function given(r: Repo, msg: string, files: Tree, who = 'Aya'): Repo {
  const tree = { ...treeOf(r), ...files };
  const [next, c] = put(r, msg, tree, head(r) ? [head(r)!.id] : [], who);
  return { ...next, ready: true, heads: { ...next.heads, [r.branch]: c.id }, work: { ...tree }, index: { ...tree } };
}
/** Somebody else pushed something while you were not looking. */
export function pushed(r: Repo, branch: string, msg: string, files: Tree, who = 'Aya'): Repo {
  const base = r.origin?.[branch] ?? r.heads[branch];
  const tree = { ...(base ? r.commits[base]!.tree : {}), ...files };
  const [next, c] = put(r, msg, tree, base ? [base] : [], who);
  return { ...next, origin: { ...(next.origin ?? {}), [branch]: c.id } };
}
export const online = (r: Repo): Repo => ({ ...r, origin: Object.fromEntries(Object.entries(r.heads).filter((x): x is [string, string] => !!x[1])), seen: Object.fromEntries(Object.entries(r.heads).filter((x): x is [string, string] => !!x[1])) });
export const save = (r: Repo, file: string, text: string): Repo => ({ ...r, work: { ...r.work, [file]: text } });

export function history(r: Repo, from: string | null | undefined): Commit[] {
  const out: Commit[] = [];
  const seen = new Set<string>();
  const queue = from ? [from] : [];
  while (queue.length) {
    const id = queue.shift()!;
    if (seen.has(id)) continue;
    seen.add(id);
    const c = r.commits[id]!;
    out.push(c);
    queue.push(...c.parents);
  }
  return out;
}
const isIn = (r: Repo, id: string, tip: string | null | undefined) => history(r, tip).some((c) => c.id === id);
/** The last commit that both sides have. */
function base(r: Repo, a: string, b: string): Commit | null {
  const mine = new Set(history(r, a).map((c) => c.id));
  return history(r, b).find((c) => mine.has(c.id)) ?? null;
}
export const conflicted = (text: string | undefined) => !!text && /^(<{7}|={7}|>{7})/m.test(text);

export interface Status {
  staged: [string, string][];
  changed: [string, string][];
  fresh: string[];
}
export function status(r: Repo): Status {
  const last = treeOf(r);
  const names = [...new Set([...Object.keys(last), ...Object.keys(r.index), ...Object.keys(r.work)])].sort();
  const staged: [string, string][] = [];
  const changed: [string, string][] = [];
  const fresh: string[] = [];
  for (const f of names) {
    if (r.index[f] !== last[f]) staged.push([f, last[f] === undefined ? 'new file' : r.index[f] === undefined ? 'deleted' : 'modified']);
    if (r.work[f] !== r.index[f]) {
      if (r.index[f] === undefined) {
        if (r.work[f] !== undefined && !r.ignore.includes(f)) fresh.push(f);
      } else changed.push([f, r.work[f] === undefined ? 'deleted' : 'modified']);
    }
  }
  return { staged, changed, fresh };
}
const clean = (r: Repo) => {
  const s = status(r);
  return !s.staged.length && !s.changed.length;
};

/** Lines that are only on one side, the way a diff shows them. */
export function diffLines(a = '', b = ''): string[] {
  const [x, y] = [a ? a.split('\n') : [], b ? b.split('\n') : []];
  const n = x.length;
  const m = y.length;
  const t = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) t[i]![j] = x[i] === y[j] ? t[i + 1]![j + 1]! + 1 : Math.max(t[i + 1]![j]!, t[i]![j + 1]!);
  const out: string[] = [];
  let [i, j] = [0, 0];
  while (i < n || j < m) {
    if (i < n && j < m && x[i] === y[j]) out.push(` ${x[i++]}`), j++;
    else if (i < n && (j >= m || t[i + 1]![j]! >= t[i]![j + 1]!)) out.push(`-${x[i++]}`);
    else out.push(`+${y[j++]}`);
  }
  return out;
}

const words = (line: string): string[] => [...line.matchAll(/"([^"]*)"|'([^']*)'|(\S+)/g)].map((m) => m[1] ?? m[2] ?? m[3]!);

/** One line, as typed. */
export function git(r: Repo, line: string): GitRun {
  const say = (...out: string[]): GitRun => ({ repo: r, out });
  const w = words(line.trim());
  const [cmd, ...rest] = w;
  switch (cmd) {
    case undefined:
      return say();
    case 'clear':
    case 'cls':
      return { repo: r, out: [], clear: true };
    case 'ls':
    case 'dir':
      return say(Object.keys(r.work).sort().join('   ') || '');
    case 'pwd':
      return say('/home/you/project');
    case 'cat':
    case 'type':
      return say(...(r.work[rest[0] ?? ''] !== undefined ? r.work[rest[0]!]!.split('\n') : [`cat: ${rest[0] ?? ''}: No such file or directory`]));
    case 'touch':
      return rest[0] ? { repo: r.work[rest[0]] === undefined ? save(r, rest[0], '') : r, out: [] } : say('touch: missing file operand');
    case 'rm': {
      if (r.work[rest[0] ?? ''] === undefined) return say(`rm: cannot remove '${rest[0] ?? ''}': No such file or directory`);
      const work = { ...r.work };
      delete work[rest[0]!];
      return { repo: { ...r, work }, out: [] };
    }
    case 'echo': {
      const m = /^echo\s+(.*?)\s*(>>?)\s*(\S+)$/.exec(line.trim());
      if (!m) return say(rest.join(' '));
      const text = words(m[1]!).join(' ');
      const old = r.work[m[3]!];
      return { repo: save(r, m[3]!, m[2] === '>>' && old ? `${old}\n${text}` : text), out: [] };
    }
    case 'help':
      return say('git status, add, commit, log, diff, branch, switch, merge,', 'pull, push, fetch, stash, restore, revert', 'ls, cat <file>, clear');
    case 'git':
      break;
    default:
      return say(`${cmd}: command not found`);
  }
  const [sub, ...a] = rest;
  if (!sub) return say('usage: git <command> [<args>]');
  if (sub === '--version' || sub === 'version') return say('git version 2.52.0');
  if (sub === 'config') return say();
  if (sub === 'init') return r.ready ? say('Reinitialized existing Git repository in /home/you/project/.git/') : { repo: { ...r, ready: true }, out: ['Initialized empty Git repository in /home/you/project/.git/'] };
  if (!r.ready) return say('fatal: not a git repository (or any of the parent directories): .git');
  const last = head(r);
  const flags = a.filter((x) => x.startsWith('-'));
  const args = a.filter((x) => !x.startsWith('-'));
  const has = (...f: string[]) => flags.some((x) => f.includes(x));

  const integrate = (theirs: string, name: string, msg: string): GitRun => {
    const mine = last?.id;
    if (!mine) return { repo: { ...r, heads: { ...r.heads, [r.branch]: theirs }, work: { ...r.commits[theirs]!.tree }, index: { ...r.commits[theirs]!.tree } }, out: [] };
    if (isIn(r, theirs, mine)) return say('Already up to date.');
    if (!clean(r)) return say('error: Your local changes to the following files would be overwritten by merge:', ...status(r).staged.concat(status(r).changed).map(([f]) => `        ${f}`), 'Please commit your changes or stash them before you merge.', 'Aborting');
    const other = r.commits[theirs]!;
    if (isIn(r, mine, theirs)) return { repo: { ...r, heads: { ...r.heads, [r.branch]: theirs }, work: { ...other.tree }, index: { ...other.tree } }, out: [`Updating ${mine}..${theirs}`, 'Fast-forward', ...changes(last!.tree, other.tree)] };
    const from = base(r, mine, theirs)?.tree ?? {};
    const tree: Tree = { ...last!.tree };
    const bad: string[] = [];
    for (const f of new Set([...Object.keys(from), ...Object.keys(other.tree), ...Object.keys(tree)])) {
      const [o, x, y] = [from[f], last!.tree[f], other.tree[f]];
      if (x === y || y === o) continue;
      if (x === o) {
        if (y === undefined) delete tree[f];
        else tree[f] = y;
        continue;
      }
      bad.push(f);
      tree[f] = clash(o ?? '', x ?? '', y ?? '', name);
    }
    if (bad.length) return { repo: { ...r, work: tree, merging: { theirs, name, files: bad } }, out: [...bad.flatMap((f) => [`Auto-merging ${f}`, `CONFLICT (content): Merge conflict in ${f}`]), 'Automatic merge failed; fix conflicts and then commit the result.'] };
    const [next, c] = put(r, msg, tree, [mine, theirs]);
    return { repo: { ...next, heads: { ...next.heads, [r.branch]: c.id }, work: { ...tree }, index: { ...tree } }, out: ["Merge made by the 'ort' strategy.", ...changes(last!.tree, tree)] };
  };

  switch (sub) {
    case 'status': {
      const s = status(r);
      const out = [`On branch ${r.branch}`];
      if (!last) out.push('', 'No commits yet');
      const up = r.seen[r.branch];
      if (up && last) {
        const ahead = history(r, last.id).filter((c) => !isIn(r, c.id, up)).length;
        const behind = history(r, up).filter((c) => !isIn(r, c.id, last.id)).length;
        out.push(ahead && behind ? `Your branch and 'origin/${r.branch}' have diverged.` : ahead ? `Your branch is ahead of 'origin/${r.branch}' by ${ahead} commit${ahead > 1 ? 's' : ''}.` : behind ? `Your branch is behind 'origin/${r.branch}' by ${behind} commit${behind > 1 ? 's' : ''}.` : `Your branch is up to date with 'origin/${r.branch}'.`);
      }
      if (r.merging) {
        const open = r.merging.files.filter((f) => r.work[f] !== r.index[f] || conflicted(r.work[f]));
        out.push('', ...(open.length ? ['You have unmerged paths.', '  (fix conflicts and run "git commit")', '', 'Unmerged paths:', ...open.map((f) => `        both modified:   ${f}`)] : ['All conflicts fixed but you are still merging.', '  (use "git commit" to conclude merge)']));
      }
      if (s.staged.length) out.push('', 'Changes to be committed:', ...s.staged.map(([f, k]) => `        ${k}:   ${f}`));
      const rest2 = s.changed.filter(([f]) => !r.merging?.files.includes(f));
      if (rest2.length) out.push('', 'Changes not staged for commit:', ...rest2.map(([f, k]) => `        ${k}:   ${f}`));
      if (s.fresh.length) out.push('', 'Untracked files:', ...s.fresh.map((f) => `        ${f}`));
      if (!s.staged.length && !s.changed.length && !s.fresh.length) out.push('', last ? 'nothing to commit, working tree clean' : 'nothing to commit (create/copy files and use "git add" to track)');
      else if (!s.staged.length && !r.merging) out.push('', s.changed.length ? 'no changes added to commit (use "git add" and/or "git commit -a")' : 'nothing added to commit but untracked files present (use "git add" to track)');
      return say(...out);
    }
    case 'add': {
      if (!a.length) return say('Nothing specified, nothing added.');
      const all = args.includes('.') || has('-A', '--all');
      const index = { ...r.index };
      const names = all ? [...new Set([...Object.keys(r.work), ...Object.keys(r.index)])].filter((f) => !r.ignore.includes(f) || r.index[f] !== undefined) : args;
      for (const f of names) {
        if (r.work[f] === undefined && r.index[f] === undefined) return say(`fatal: pathspec '${f}' did not match any files`);
        if (r.work[f] === undefined) delete index[f];
        else index[f] = r.work[f]!;
      }
      return { repo: { ...r, index }, out: [] };
    }
    case 'commit': {
      let repo = r;
      if (has('-a', '-am', '--all')) {
        const index = { ...r.index };
        for (const f of Object.keys(index)) if (r.work[f] === undefined) delete index[f];
        else index[f] = r.work[f]!;
        repo = { ...r, index };
      }
      const msg = args[0] ?? (r.merging ? `Merge branch '${r.merging.name}'` : '');
      if (r.merging && r.merging.files.some((f) => conflicted(repo.index[f]) || repo.index[f] === last?.tree[f] && conflicted(repo.work[f]))) return say('error: Committing is not possible because you have unmerged files.', 'hint: Fix them up in the work tree, and then use "git add <file>"', 'fatal: Exiting because of an unresolved conflict.');
      if (has('--amend') && last && !r.merging) {
        const [next, c] = put(repo, msg || last.msg, repo.index, last.parents);
        return { repo: { ...next, heads: { ...next.heads, [r.branch]: c.id } }, out: [`[${r.branch} ${c.id}] ${c.msg}`] };
      }
      if (!msg) return say('Aborting commit due to empty commit message.', 'hint: git commit -m "What you changed"');
      if (same(repo.index, last?.tree ?? {}) && !r.merging) return git(r, 'git status');
      const [next, c] = put(repo, msg, repo.index, [...(last ? [last.id] : []), ...(r.merging ? [r.merging.theirs] : [])]);
      return { repo: { ...next, heads: { ...next.heads, [r.branch]: c.id }, merging: null }, out: [`[${r.branch}${last ? '' : ' (root-commit)'} ${c.id}] ${msg}`, ...changes(last?.tree ?? {}, c.tree)] };
    }
    case 'log': {
      const list = history(r, last?.id);
      if (!list.length) return say(`fatal: your current branch '${r.branch}' does not have any commits yet`);
      const tag = (c: Commit) => {
        const at = [...(c.id === last?.id ? [`HEAD -> ${r.branch}`] : []), ...Object.entries(r.heads).filter(([b, id]) => id === c.id && b !== r.branch).map(([b]) => b), ...Object.entries(r.seen).filter(([, id]) => id === c.id).map(([b]) => `origin/${b}`)];
        return at.length ? ` (${at.join(', ')})` : '';
      };
      return say(...list.slice(0, 12).flatMap((c) => (has('--oneline') ? [`${c.id}${tag(c)} ${c.msg}`] : [`commit ${c.id}${tag(c)}`, `Author: ${c.who}`, '', `    ${c.msg}`, ''])));
    }
    case 'diff': {
      const [from, to] = has('--staged', '--cached') ? [treeOf(r), r.index] : [r.index, r.work];
      const files = Object.keys({ ...from, ...to }).filter((f) => from[f] !== to[f] && from[f] !== undefined && (!args.length || args.includes(f)));
      return say(...files.flatMap((f) => [`diff --git a/${f} b/${f}`, ...diffLines(from[f], to[f]).filter((l, i, all) => l[0] !== ' ' || all.slice(Math.max(0, i - 1), i + 2).some((x) => x[0] !== ' '))]));
    }
    case 'branch': {
      if (has('-d', '-D', '--delete')) {
        const b = args[0] ?? '';
        if (!(b in r.heads)) return say(`error: branch '${b}' not found`);
        if (b === r.branch) return say(`error: cannot delete branch '${b}' used by worktree at '/home/you/project'`);
        if (!has('-D') && !isIn(r, r.heads[b]!, last?.id)) return say(`error: the branch '${b}' is not fully merged`, `hint: If you are sure you want to delete it, run 'git branch -D ${b}'`);
        const heads = { ...r.heads };
        delete heads[b];
        return { repo: { ...r, heads }, out: [`Deleted branch ${b} (was ${r.heads[b]}).`] };
      }
      if (args[0]) return args[0] in r.heads ? say(`fatal: a branch named '${args[0]}' already exists`) : { repo: { ...r, heads: { ...r.heads, [args[0]]: last?.id ?? null } }, out: [] };
      return say(...Object.keys(r.heads).sort().map((b) => `${b === r.branch ? '*' : ' '} ${b}`), ...(has('-a', '--all') ? Object.keys(r.seen).map((b) => `  remotes/origin/${b}`) : []));
    }
    case 'switch':
    case 'checkout': {
      if (sub === 'checkout' && a.includes('--')) return git(r, `git restore ${args.join(' ')}`);
      const make = has('-c', '-b', '--create');
      const b = args[0] ?? '';
      if (!b) return say('fatal: missing branch or commit argument');
      if (make && b in r.heads) return say(`fatal: a branch named '${b}' already exists`);
      if (!make && !(b in r.heads)) {
        if (!r.seen[b]) return say(sub === 'switch' ? `fatal: invalid reference: ${b}` : `error: pathspec '${b}' did not match any file(s) known to git`);
        const tree = r.commits[r.seen[b]!]!.tree;
        return { repo: { ...r, branch: b, heads: { ...r.heads, [b]: r.seen[b]! }, work: { ...tree }, index: { ...tree } }, out: [`branch '${b}' set up to track 'origin/${b}'.`, `Switched to a new branch '${b}'`] };
      }
      if (make) return { repo: { ...r, branch: b, heads: { ...r.heads, [b]: last?.id ?? null } }, out: [`Switched to a new branch '${b}'`] };
      if (b === r.branch) return say(`Already on '${b}'`);
      const tree = r.heads[b] ? r.commits[r.heads[b]!]!.tree : {};
      const danger = status(r).staged.concat(status(r).changed).filter(([f]) => tree[f] !== treeOf(r)[f]);
      if (danger.length) return say('error: Your local changes to the following files would be overwritten by checkout:', ...danger.map(([f]) => `        ${f}`), 'Please commit your changes or stash them before you switch branches.', 'Aborting');
      // Changes that touch nothing on the other branch travel along.
      const carry = (now: Tree): Tree => {
        const out = { ...tree };
        for (const f of new Set([...Object.keys(now), ...Object.keys(treeOf(r))])) if (now[f] !== treeOf(r)[f]) {
          if (now[f] === undefined) delete out[f];
          else out[f] = now[f]!;
        }
        return out;
      };
      return { repo: { ...r, branch: b, work: carry(r.work), index: carry(r.index) }, out: [`Switched to branch '${b}'`] };
    }
    case 'merge': {
      if (has('--abort')) return r.merging ? { repo: { ...r, merging: null, work: { ...treeOf(r) }, index: { ...treeOf(r) } }, out: [] } : say('fatal: There is no merge to abort (MERGE_HEAD missing).');
      const b = args[0] ?? '';
      const theirs = r.heads[b] ?? r.seen[b.replace(/^origin\//, '')];
      if (!theirs) return say(`merge: ${b || '?'} - not something we can merge`);
      return integrate(theirs, b, `Merge branch '${b}'`);
    }
    case 'fetch':
    case 'pull': {
      if (!r.origin) return say("fatal: 'origin' does not appear to be a git repository");
      const news = Object.entries(r.origin).filter(([b, id]) => r.seen[b] !== id);
      const lines = news.flatMap(([b, id]) => [r.seen[b] ? `   ${r.seen[b]}..${id}  ${b} -> origin/${b}` : ` * [new branch]      ${b} -> origin/${b}`]);
      const known = { ...r, seen: { ...r.seen, ...r.origin } };
      const from = news.length ? ['From github.example/three-dots/site', ...lines] : [];
      if (sub === 'fetch') return { repo: known, out: from };
      const theirs = known.seen[r.branch];
      if (!theirs) return { repo: known, out: [...from, `There is no tracking information for the current branch.`] };
      const got = ((): GitRun => {
        const keep = r;
        r = known;
        const res = integrate(theirs, `origin/${known.branch}`, `Merge branch '${known.branch}' of github.example/three-dots/site`);
        r = keep;
        return res;
      })();
      return { repo: got.repo, out: [...from, ...got.out] };
    }
    case 'push': {
      if (!r.origin) return say("fatal: No configured push destination.");
      if (!last) return say(`error: src refspec ${r.branch} does not match any`);
      const there = r.origin[r.branch];
      const named = args.length >= 2 || has('-u', '--set-upstream');
      if (!there && !named) return say(`fatal: The current branch ${r.branch} has no upstream branch.`, 'To push the current branch and set the remote as upstream, use', '', `    git push --set-upstream origin ${r.branch}`);
      if (there === last.id) return say('Everything up-to-date');
      if (there && !isIn(r, there, last.id) && !has('--force', '-f', '--force-with-lease')) return say('To github.example/three-dots/site', ` ! [rejected]        ${r.branch} -> ${r.branch} (fetch first)`, "error: failed to push some refs to 'github.example/three-dots/site'", 'hint: Updates were rejected because the remote contains work that you do not', 'hint: have locally. Use "git pull" before pushing again.');
      return { repo: { ...r, origin: { ...r.origin, [r.branch]: last.id }, seen: { ...r.seen, [r.branch]: last.id } }, out: ['To github.example/three-dots/site', there ? `   ${there}..${last.id}  ${r.branch} -> ${r.branch}` : ` * [new branch]      ${r.branch} -> ${r.branch}`, ...(has('-u', '--set-upstream') ? [`branch '${r.branch}' set up to track 'origin/${r.branch}'.`] : [])] };
    }
    case 'stash': {
      const what = args[0] ?? 'push';
      if (what === 'list') return say(...r.stash.map((_, i) => `stash@{${i}}: WIP on ${r.branch}`));
      if (what === 'pop' || what === 'apply') {
        const [top, ...others] = r.stash;
        if (!top) return say('No stash entries found.');
        return { repo: { ...r, work: { ...r.work, ...top.work }, stash: what === 'pop' ? others : r.stash }, out: [`On branch ${r.branch}`, 'Changes not staged for commit:', ...Object.keys(top.work).map((f) => `        modified:   ${f}`), ...(what === 'pop' ? ['Dropped refs/stash@{0}'] : [])] };
      }
      if (clean(r)) return say('No local changes to save');
      const s = status(r);
      const work = Object.fromEntries([...s.staged, ...s.changed].map(([f]) => [f, r.work[f] ?? '']));
      return { repo: { ...r, stash: [{ work, index: {} }, ...r.stash], work: { ...r.work, ...treeOf(r) }, index: { ...treeOf(r) } }, out: [`Saved working directory and index state WIP on ${r.branch}: ${last?.id} ${last?.msg}`] };
    }
    case 'restore': {
      const names = args.includes('.') ? Object.keys(r.index) : args;
      if (!names.length) return say('fatal: you must specify path(s) to restore');
      const staged = has('--staged', '-S');
      const [from, to] = staged ? [treeOf(r), { ...r.index }] : [r.index, { ...r.work }];
      for (const f of names) {
        if (from[f] === undefined && to[f] === undefined) return say(`error: pathspec '${f}' did not match any file(s) known to git`);
        if (from[f] === undefined) {
          if (!staged) return say(`error: pathspec '${f}' did not match any file(s) known to git`);
          delete to[f];
        } else to[f] = from[f]!;
      }
      return { repo: staged ? { ...r, index: to } : { ...r, work: to }, out: [] };
    }
    case 'revert': {
      const c = args[0] === 'HEAD' ? last : Object.values(r.commits).find((x) => args[0] && x.id.startsWith(args[0]));
      if (!c) return say(`fatal: bad revision '${args[0] ?? ''}'`);
      if (!clean(r)) return say('error: your local changes would be overwritten by revert.', 'hint: commit your changes or stash them to proceed.');
      const before = c.parents[0] ? r.commits[c.parents[0]]!.tree : {};
      const tree = { ...treeOf(r) };
      for (const f of new Set([...Object.keys(before), ...Object.keys(c.tree)])) if (before[f] !== c.tree[f]) {
        if (before[f] === undefined) delete tree[f];
        else tree[f] = before[f]!;
      }
      const [next, made] = put(r, `Revert "${c.msg}"`, tree, last ? [last.id] : []);
      return { repo: { ...next, heads: { ...next.heads, [r.branch]: made.id }, work: { ...tree }, index: { ...tree } }, out: [`[${r.branch} ${made.id}] ${made.msg}`, ...changes(last?.tree ?? {}, tree)] };
    }
    case 'reset': {
      if (has('--hard')) return { repo: { ...r, work: { ...r.work, ...treeOf(r) }, index: { ...treeOf(r) }, merging: null }, out: [`HEAD is now at ${last?.id} ${last?.msg}`] };
      return { repo: { ...r, index: { ...treeOf(r) } }, out: status(r).staged.length ? ['Unstaged changes after reset:', ...status(r).staged.map(([f]) => `M       ${f}`)] : [] };
    }
    case 'remote':
      return say(...(r.origin ? (has('-v') ? ['origin  github.example/three-dots/site (fetch)', 'origin  github.example/three-dots/site (push)'] : ['origin']) : []));
    default:
      return say(`git: '${sub}' is not a git command. See 'git --help'.`);
  }
}

function changes(a: Tree, b: Tree): string[] {
  const files = Object.keys({ ...a, ...b }).filter((f) => a[f] !== b[f]);
  let [plus, minus] = [0, 0];
  for (const f of files) for (const l of diffLines(a[f], b[f])) {
    if (l[0] === '+') plus++;
    if (l[0] === '-') minus++;
  }
  return files.length ? [` ${files.length} file${files.length > 1 ? 's' : ''} changed${plus ? `, ${plus} insertion${plus > 1 ? 's' : ''}(+)` : ''}${minus ? `, ${minus} deletion${minus > 1 ? 's' : ''}(-)` : ''}`] : [];
}

/** Both sides changed the same file: lines that differ get the famous marks. */
function clash(o: string, x: string, y: string, name: string): string {
  const [a, b] = [x.split('\n'), y.split('\n')];
  let top = 0;
  while (top < a.length && top < b.length && a[top] === b[top]) top++;
  let end = 0;
  while (end < a.length - top && end < b.length - top && a[a.length - 1 - end] === b[b.length - 1 - end]) end++;
  void o;
  return [...a.slice(0, top), '<<<<<<< HEAD', ...a.slice(top, a.length - end), '=======', ...b.slice(top, b.length - end), `>>>>>>> ${name}`, ...a.slice(a.length - end)].join('\n');
}
