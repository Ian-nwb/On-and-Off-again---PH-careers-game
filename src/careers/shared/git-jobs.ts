import { type Repo, conflicted, emptyRepo, given, head, history, online, pushed, save } from '../../work/git';
import type { GitJob } from '../../work/types';

/* Exercises for the Git course, shared by the web studio and the testers. */

const HOME = '<h1>Lola Ising</h1>\n<p>Open until 5 PM</p>';
const MENU = '<h2>Suman</h2>\n<p>95 pesos</p>\n<p>Fresh every day</p>';
const messages = (r: Repo, branch = r.branch) => history(r, r.heads[branch]).map((c) => c.msg);

const first: GitJob = {
  kind: 'git',
  id: 'gt-first',
  title: 'The first save point',
  who: 'migs',
  brief: 'This folder has two files and no memory. Give it one. Afterwards change something and save it again. Type git status as often as you like, that is what it is for.',
  minutes: 10,
  learn: 'git-first',
  repo: () => emptyRepo({ 'index.html': HOME, 'notes.txt': 'call Lola back' }),
  goals: [
    { text: 'Make a repository out of this folder', hint: 'git init', done: (r) => r.ready },
    { text: 'Put only index.html into the staging area', hint: 'git add index.html. The notes are private.', done: (r) => r.index['index.html'] !== undefined && r.index['notes.txt'] === undefined },
    { text: 'Make the first commit, with a message that says something', hint: 'git commit -m "Add start page"', done: (r) => !!head(r) && head(r)!.tree['index.html'] !== undefined && head(r)!.msg.trim().length >= 6 },
    { text: 'Change index.html: open until 6 PM. Then save that as a second commit', hint: 'Tap the file, change it, save it. Then git add index.html and git commit -m "..."', done: (r) => history(r, head(r)?.id).length >= 2 && /6 PM/.test(head(r)!.tree['index.html'] ?? '') },
  ],
  solution: ['git init', 'git status', 'git add index.html', 'git commit -m "Add start page"', 'edit index.html\n<h1>Lola Ising</h1>\n<p>Open until 6 PM</p>', 'git add index.html', 'git commit -m "Lola is open until 6 now"'],
  after: 'From now on nothing gets lost. Except for the notes, if your laptop falls into the sea.',
};

const branch: GitJob = {
  kind: 'git',
  id: 'gt-branch',
  title: 'A world of your own',
  who: 'migs',
  brief: 'We need a footer. But the page is live, so please do not work on main. Make a branch, build it there, bring it back, and tidy up after yourself.',
  minutes: 12,
  learn: 'git-branch',
  repo: () => given(emptyRepo(), 'Start page', { 'index.html': HOME }),
  goals: [
    { text: 'Create a branch called footer and go there', hint: 'git switch -c footer', done: (r, typed) => 'footer' in r.heads || typed.some((x) => /^git (switch|checkout) .*footer/.test(x)) },
    { text: 'Add a <footer> to index.html and commit it on this branch', hint: 'Tap the file, add a line <footer>12 Mabini Street</footer>, save. Then git add and git commit.', done: (r) => Object.values(r.commits).some((c) => /<footer>/.test(c.tree['index.html'] ?? '')) },
    { text: 'Go back to main and bring the footer in', hint: 'git switch main, then git merge footer', done: (r) => r.branch === 'main' && /<footer>/.test(head(r)?.tree['index.html'] ?? '') },
    { text: 'Delete the branch, it has done its job', hint: 'git branch -d footer', done: (r) => !('footer' in r.heads) && /<footer>/.test(head(r)?.tree['index.html'] ?? '') },
  ],
  solution: ['git switch -c footer', `edit index.html\n${HOME}\n<footer>12 Mabini Street</footer>`, 'git add index.html', 'git commit -m "Add footer with address"', 'git switch main', 'git merge footer', 'git branch -d footer'],
  after: 'On main nobody has noticed anything. That is the biggest compliment for a branch.',
};

const push: GitJob = {
  kind: 'git',
  id: 'gt-push',
  title: 'Aya was faster',
  who: 'aya',
  brief: 'I have pushed the new photo this morning! Oh, you have a commit as well? Then look what Git says. It is not angry. It only wants you to get my work first.',
  minutes: 10,
  learn: 'git-team',
  repo: () => pushed(save(online(given(emptyRepo(), 'Start page', { 'index.html': HOME, 'menu.html': MENU })), 'index.html', HOME.replace('5 PM', '6 PM')), 'main', 'Add photo to the menu', { 'menu.html': `${MENU}\n<img src="suman.jpg" alt="Suman">` }),
  goals: [
    { text: 'Commit your change in index.html', hint: 'git add index.html, then git commit -m "Open until 6"', done: (r) => /6 PM/.test(head(r)?.tree['index.html'] ?? '') },
    { text: 'Try to push it, and read what Git answers', hint: 'git push. It will be refused. That is part of it.', done: (_, typed) => typed.some((x) => /^git push/.test(x)) },
    { text: 'Get the work of Aya', hint: 'git pull', done: (r) => /suman\.jpg/.test(head(r)?.tree['menu.html'] ?? '') },
    { text: 'And now push both together', hint: 'git push', done: (r) => !!r.origin && r.origin.main === r.heads.main && /6 PM/.test(r.commits[r.origin.main!]!.tree['index.html'] ?? '') && /suman\.jpg/.test(r.commits[r.origin.main!]!.tree['menu.html'] ?? '') },
  ],
  solution: ['git add index.html', 'git commit -m "Open until 6"', 'git push # may fail', 'git pull', 'git push'],
  after: 'My photo and your six o\'clock, together on one server. Is that not romantic? No? Okay.',
};

const conflict: GitJob = {
  kind: 'git',
  id: 'gt-conflict',
  title: '100 or 98?',
  who: 'migs',
  brief: 'You have written 100 pesos, Aya has written 98, in the same line. I have called Lola: it is 98. Bring the branch aya-prices into main and solve it. Calmly.',
  minutes: 12,
  level: 2,
  learn: 'git-conflict',
  repo: () => {
    let r = given(emptyRepo(), 'Menu', { 'menu.html': MENU });
    const start = r.heads.main!;
    r = given({ ...r, branch: 'aya-prices', heads: { ...r.heads, 'aya-prices': start } }, 'New prices from Aya', { 'menu.html': MENU.replace('95', '98') });
    r = { ...r, branch: 'main', work: { ...r.commits[start]!.tree }, index: { ...r.commits[start]!.tree } };
    return given(r, 'Round price', { 'menu.html': MENU.replace('95', '100') }, 'You');
  },
  goals: [
    { text: 'Merge the branch aya-prices into main', hint: 'git merge aya-prices', done: (r) => !!r.merging || messages(r).includes('New prices from Aya') },
    { text: 'Open menu.html: only "98 pesos" stays, all the signs go', hint: 'Tap menu.html. Delete the line with 100, and the three lines with <<<<<<<, ======= and >>>>>>>.', done: (r) => /98 pesos/.test(r.work['menu.html'] ?? '') && !/100 pesos/.test(r.work['menu.html'] ?? '') && !conflicted(r.work['menu.html']) },
    { text: 'Tell Git that it is solved, and finish the merge', hint: 'git add menu.html, then git commit -m "Merge new prices"', done: (r) => !r.merging && head(r)!.parents.length === 2 && head(r)!.tree['menu.html'] === MENU.replace('95', '98') },
  ],
  solution: ['git merge aya-prices', `edit menu.html\n${MENU.replace('95', '98')}`, 'git add menu.html', 'git commit -m "Merge new prices"'],
  after: 'You did not sweat. I saw it. My first conflict took me an afternoon and a bag of chips.',
};

const undoRepo = () => given(given(given(emptyRepo(), 'Menu', { 'menu.html': MENU }), 'Make everything pink', { 'style.css': 'body { background: hotpink; }' }, 'Enzo'), 'Add opening hours', { 'index.html': HOME });
const pinkId = history(undoRepo(), undoRepo().heads.main).find((c) => c.msg === 'Make everything pink')!.id;
const undo: GitJob = {
  kind: 'git',
  id: 'gt-undo',
  title: 'Enzo was creative',
  who: 'migs',
  brief: 'Enzo has "quickly tried something" and committed it. The page is pink. The client is not. Take only this commit back, with a new one, so that everybody can see what happened. And you have changed something in menu.html by accident, throw that away.',
  minutes: 12,
  level: 2,
  learn: 'git-undo',
  repo: () => save(online(undoRepo()), 'menu.html', `${MENU}\nasdfasdf`),
  goals: [
    { text: 'Throw away the accidental change in menu.html', hint: 'git restore menu.html', done: (r) => r.work['menu.html'] === MENU },
    { text: 'Find the number of the pink commit', hint: 'git log --oneline', done: (_, typed) => typed.some((x) => /^git log/.test(x)) },
    { text: 'Take it back with a new commit', hint: 'git revert and the number in front of "Make everything pink"', done: (r) => messages(r)[0] === 'Revert "Make everything pink"' && head(r)!.tree['style.css'] === undefined && head(r)!.tree['index.html'] === HOME },
    { text: 'Push it, so that the page is normal again', hint: 'git push', done: (r) => r.origin?.main === r.heads.main && messages(r).length === 4 },
  ],
  solution: ['git restore menu.html', 'git log --oneline', `git revert ${pinkId}`, 'git push'],
  after: 'White again. Enzo is sad. He says that pink would have been "the future".',
};

const stash: GitJob = {
  kind: 'git',
  id: 'gt-stash',
  title: 'Quickly, the price is wrong!',
  who: 'enzo',
  brief: 'I KNOW that you are in the middle of something. But the client is on the phone, and the price in menu.html on main is wrong. 98, not 95! Quickly! Quickly!',
  minutes: 14,
  level: 3,
  learn: 'git-undo',
  repo: () => {
    const r = given(emptyRepo(), 'Menu and start page', { 'index.html': HOME, 'menu.html': MENU });
    const on = online(r);
    return save({ ...on, branch: 'new-header', heads: { ...on.heads, 'new-header': on.heads.main! } }, 'menu.html', `<header>half finis\n${MENU}`);
  },
  goals: [
    { text: 'You are on new-header with half a header. Put it into the drawer', hint: 'git stash', done: (_, typed) => typed.some((x) => /^git stash(\s+push.*)?$/.test(x.trim())) },
    { text: 'On main: correct the price to 98 and commit it', hint: 'git switch main, change menu.html, git add menu.html, git commit -m "Fix price"', done: (r) => /98 pesos/.test(r.commits[r.heads.main!]!.tree['menu.html'] ?? '') },
    { text: 'Push it', hint: 'git push', done: (r) => r.origin?.main === r.heads.main && /98 pesos/.test(r.commits[r.origin!.main!]!.tree['menu.html'] ?? '') },
    { text: 'Back to new-header, and get your half header out again', hint: 'git switch new-header, then git stash pop', done: (r) => r.branch === 'new-header' && r.stash.length === 0 && (r.work['menu.html'] ?? '').startsWith('<header>') },
  ],
  solution: ['git stash', 'git switch main', `edit menu.html\n${MENU.replace('95', '98')}`, 'git add menu.html', 'git commit -m "Fix price of suman"', 'git push', 'git switch new-header', 'git stash pop'],
  after: 'Two minutes! The client did not even notice that I was gone. What were you doing before? Something with a head?',
};

export const GIT_GYM: GitJob[] = [first, branch, push, conflict, undo, stash];
export const GIT = { first, branch, push, conflict, undo, stash };
