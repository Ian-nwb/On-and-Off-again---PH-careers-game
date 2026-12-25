/**
 * Plays the app on a running emulator, the way a person would, and looks at the result.
 * Talks to the page through the debugging port that only the test build opens.
 */
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { registerHooks } from 'node:module';

const APP = 'com.centaim.offandon';
const adb = (...args) => execFileSync('adb', args, { encoding: 'utf8', maxBuffer: 1 << 28 }).trim();
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const problems = [];
const check = (what, ok, more = '') => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}${more ? `: ${more}` : ''}`);
  if (!ok) problems.push(what);
};

adb('install', '-r', 'off-and-on-again.apk');
adb('shell', 'svc', 'wifi', 'disable');
adb('shell', 'svc', 'data', 'disable');
adb('logcat', '-c');
adb('shell', 'am', 'start', '-W', '-n', `${APP}/.MainActivity`);

/* ------------------------------------------------- a line into the page */

let socket;
let count = 0;
const open = new Map();
const errors = [];
async function connect() {
  for (let i = 0; i < 60; i++) {
    try {
      const pid = adb('shell', 'pidof', APP);
      adb('forward', 'tcp:9333', `localabstract:webview_devtools_remote_${pid}`);
      const pages = await (await fetch('http://127.0.0.1:9333/json')).json();
      const page = pages.find((p) => p.type === 'page');
      if (page) {
        console.log((await (await fetch('http://127.0.0.1:9333/json/version')).json()).Browser, page.url);
        socket = new WebSocket(page.webSocketDebuggerUrl);
        await new Promise((ok, no) => ((socket.onopen = ok), (socket.onerror = no)));
        break;
      }
    } catch {
      /* Not up yet. */
    }
    await wait(1500);
  }
  if (!socket) throw new Error('The page did not open');
  // Capacitor tries this once before there is a page, complains, and then does it again.
  const early = (line) => /Error injecting safe area CSS/.test(line);
  socket.onmessage = ({ data }) => {
    const m = JSON.parse(data);
    if (m.id) return open.get(m.id)?.(m);
    if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text);
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') {
      const line = m.params.args.map((a) => a.value ?? a.description).join(' ');
      if (!early(line)) errors.push(line);
    }
  };
  await send('Runtime.enable');
  await send('Page.enable');
}
function send(method, params = {}) {
  const id = ++count;
  return new Promise((ok, no) => {
    open.set(id, (m) => (open.delete(id), m.error ? no(new Error(m.error.message)) : ok(m.result)));
    socket.send(JSON.stringify({ id, method, params }));
  });
}
async function run(f, ...args) {
  const r = await send('Runtime.evaluate', { expression: `(${f})(...${JSON.stringify(args)})`, awaitPromise: true, returnByValue: true, userGesture: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
  return r.result.value;
}
async function until(what, f, ...args) {
  for (let i = 0; i < 60; i++) {
    const v = await run(f, ...args);
    if (v) return v;
    await wait(500);
  }
  check(what, false, `never happened. On screen: ${(await run(() => document.body.innerText.replace(/\s+/g, ' '))).slice(0, 300)}`);
  throw new Error(what);
}

/** Where the page begins on the screen. Found out with one touch that the page swallows. */
let from = { x: 0, y: 0, dpr: 1 };
async function calibrate() {
  const { dpr, w, h } = await run(() => {
    const kinds = ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'mousedown', 'mouseup', 'click'];
    const swallow = (e) => {
      if (e.type === 'pointerdown') window.touchedAt = [e.clientX, e.clientY];
      e.stopImmediatePropagation();
      if (e.cancelable) e.preventDefault();
    };
    kinds.forEach((k) => addEventListener(k, swallow, { capture: true, passive: false }));
    window.calibrated = () => kinds.forEach((k) => removeEventListener(k, swallow, { capture: true }));
    return { dpr: devicePixelRatio, w: innerWidth, h: innerHeight };
  });
  const [x, y] = [Math.round((w / 2) * dpr), Math.round((h / 2) * dpr)];
  adb('shell', 'input', 'tap', String(x), String(y));
  await wait(900);
  const at = await run(() => (window.calibrated(), window.touchedAt));
  if (at) from = { x: x / dpr - at[0], y: y / dpr - at[1], dpr };
  console.log(`The page is ${w} by ${h}, ${dpr} pixels each, and begins at ${from.x.toFixed(1)}, ${from.y.toFixed(1)}`);
}
/** A real touch, through Android. */
async function touch(x, y, ms = 0) {
  const at = [String(Math.round((x + from.x) * from.dpr)), String(Math.round((y + from.y) * from.dpr))];
  if (ms) adb('shell', 'input', 'swipe', ...at, ...at, String(ms));
  else adb('shell', 'input', 'tap', ...at);
}
/** Like a person: if nothing happened, look again and tap once more. Says so, because it should not be necessary. */
async function tap(text, scope) {
  for (let go = 1; go <= 3; go++) {
    if (await tapOnce(text, scope)) return;
    console.log(`     tap ${go} on "${text}" went nowhere: ${await run(() => window.seen.join(' ') || 'no touch arrived')}`);
  }
  throw new Error(`"${text}" does not react`);
}
async function tapOnce(text, scope = 'button, [role=button], a') {
  const at = await until(
    `find "${text}"`,
    async (text, scope) => {
      const all = [...document.querySelectorAll(scope)].filter((e) => !e.disabled && !e.closest('[inert]') && e.getClientRects().length);
      const el = all.find((e) => (e.getAttribute('aria-label') ?? e.textContent).trim() === text) ?? all.find((e) => (e.getAttribute('aria-label') ?? '').startsWith(text) || e.textContent.trim().startsWith(text)) ?? all.find((e) => e.textContent.includes(text));
      if (!el) return null;
      el.scrollIntoView({ block: 'center' });
      // Nobody hits a button that is still flying in. Frames count here, because this phone is slow.
      const before = el.getBoundingClientRect();
      for (let i = 0; i < 4; i++) await new Promise((r) => requestAnimationFrame(r));
      await new Promise((r) => setTimeout(r, 200));
      const r = el.getBoundingClientRect();
      if (Math.hypot(r.x - before.x, r.y - before.y) > 1) return null;
      window.seen = [];
      window.reacted = false;
      if (!window.watching) {
        window.watching = true;
        const name = (t) => (t.closest?.('button, a, [role]') ?? t).className?.toString().split(' ')[0] || t.nodeName;
        for (const k of ['pointerdown', 'pointerup', 'pointercancel', 'contextmenu', 'click']) addEventListener(k, (e) => window.seen.push(`${k}@${Math.round(e.clientX)},${Math.round(e.clientY)}:${name(e.target)}`), true);
      }
      for (const k of ['click', 'pointerdown']) el.addEventListener(k, () => (window.reacted ||= k === 'click' || !(el instanceof HTMLElement)), { capture: true, once: true });
      return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
    },
    text,
    scope,
  );
  await touch(at.x, at.y);
  let ok = false;
  for (let i = 0; i < 10 && !ok; i++) {
    await wait(300);
    ok = await run(() => window.reacted);
  }
  await wait(500);
  return ok;
}
/** A button that belongs to Android and not to the page. */
async function press(id) {
  for (let i = 0; i < 8; i++) {
    const xml = adb('exec-out', 'uiautomator', 'dump', '/dev/tty');
    const at = xml.match(new RegExp(`resource-id="[^"]*${id}"[^>]*bounds="\\[(\\d+),(\\d+)\\]\\[(\\d+),(\\d+)\\]"`));
    if (at) {
      const [l, t, r, b] = at.slice(1).map(Number);
      adb('shell', 'input', 'tap', String((l + r) >> 1), String((t + b) >> 1));
      return true;
    }
    await wait(1000);
  }
  return false;
}
let shots = 0;
/** A small copy goes into the log, so nobody has to download anything to see it. */
async function shot(name) {
  const png = execFileSync('adb', ['exec-out', 'screencap', '-p'], { maxBuffer: 1 << 28 });
  const file = `${String(++shots).padStart(2, '0')}-${name}`;
  writeFileSync(`${file}.png`, png);
  execFileSync('python3', ['-c', 'import sys\nfrom PIL import Image\nim=Image.open(sys.argv[1]).convert("RGB")\nim.resize((300, round(300*im.height/im.width))).save(sys.argv[2],"JPEG",quality=62)', `${file}.png`, `${file}.jpg`]);
  console.log(`::group::${file} as base64\n${execFileSync('base64', ['-w0', `${file}.jpg`], { encoding: 'utf8' })}\n::endgroup::`);
}
const text = () => run(() => document.body.innerText.replace(/\s+/g, ' '));

/** The careers as they are written, so that this script knows what has to be there. Node reads the TypeScript itself. */
registerHooks({
  resolve(spec, ctx, next) {
    if (!spec.startsWith('.') || /\.\w+$/.test(spec)) return next(spec, ctx);
    for (const end of ['.ts', '/index.ts']) {
      try {
        return next(spec + end, ctx);
      } catch {
        /* Not this one. */
      }
    }
    return next(spec, ctx);
  },
});
const careerFile = async (id) => (await import(`../src/careers/${id}/index.ts`)).pack;

/* --------------------------------------------------------------- playing */

execFileSync('pip', ['install', '--quiet', '--break-system-packages', 'pillow']);
try {
  await connect();
  await until('the title appears', () => document.body.innerText.includes('Turn it off'));
  await until('the building is drawn', () => document.documentElement.dataset.ready === 'true' || document.documentElement.dataset.flat === 'true');
  check('3D works', await run(() => document.documentElement.dataset.flat !== 'true'));
  check('no internet needed', await run(() => performance.getEntriesByType('resource').every((r) => r.name.startsWith(location.origin) || r.name.startsWith('blob:') || r.name.startsWith('data:'))));
  await calibrate();
  console.log(await run(() => ['top', 'bottom'].map((s) => `${s} ${getComputedStyle(document.documentElement).getPropertyValue(`--safe-area-inset-${s}`) || 'none'}`).join(', ')), 'kept free');
  await shot('hung');
  await tap('Turn it off');
  await wait(1500);
  await tap('Turn it on again');
  await wait(5000);
  await shot('title');
  await tap('Choose your floor');
  await wait(2500);
  await shot('floors');
  await tap('Start here', '.door .key');
  await wait(2500);

  // The tour: only touch what Mags lights up.
  await tap('Show me');
  await wait(3000);
  let said = '';
  for (let i = 0; i < 70; i++) {
    const s = await run(() => {
      const hole = document.querySelector('.guide-hole')?.getBoundingClientRect();
      return { say: document.querySelector('.guide-bubble p')?.textContent ?? '', next: !!document.querySelector('.guide-bubble .key'), card: !!document.querySelector('.guide-card'), hole: hole && { x: hole.x + hole.width / 2, y: hole.y + hole.height / 2 } };
    });
    if (s.card) break;
    if (!s.say) {
      await wait(500);
      continue;
    }
    if (s.say !== said) {
      said = s.say;
      await wait(900);
      if (/phone rings|happened just before|Your receipt/.test(said)) await shot('tour');
      continue;
    }
    if (s.next) await tap('Go on');
    else if (/Tap the square/.test(said)) await tap('One person, Work has stopped');
    else if (/Choose the note/.test(said)) await tap('Screen black after cleaning', '[role=radio]');
    else if (/receipt/.test(said)) await tap('Bye, Fe');
    else if (s.hole) await touch(s.hole.x, s.hole.y);
    await wait(900);
  }
  check('the tour reaches the end', (await text()).includes('where do we begin'));
  await shot('choice');

  // First lesson: read, answer everything, with whatever is offered.
  await tap('From zero');
  await wait(2500);
  await shot('lesson');
  await tap('Leave the lesson');
  await wait(800);
  // A slow thumb, almost a second on the button. That has to count, and must not offer to copy the word.
  const learn = await run(() => {
    const r = document.querySelector('[data-guide="tab-learn"]').getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
  });
  await touch(learn.x, learn.y, 900);
  await wait(1500);
  check('holding a button is a tap', await run(() => !!document.querySelector('main.learn') && !String(getSelection())));
  await shot('learn');

  // The practice PC, typed with the real keyboard.
  await run(() => document.querySelector('[data-guide="tab-lab"]').click());
  await wait(2500);
  await shot('lab');
  await wait(5000);
  await shot('lab-later');
  await tap('Start here');
  await wait(1500);
  const box = await run(() => {
    const r = document.querySelector('#crt').getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2, h: innerHeight };
  });
  await touch(box.x, box.y);
  await wait(2500);
  const small = await run(() => innerHeight);
  check('the keyboard makes room', small < box.h - 100, `${box.h} to ${small}`);
  adb('shell', 'input', 'text', 'dir');
  await wait(600);
  await shot('keyboard');
  adb('shell', 'input', 'keyevent', '66');
  await wait(1800);
  check('dir was run', (await text()).includes('notes.txt'));
  check('the first goal is done', (await text()).includes('Go into Documents'));
  await shot('console');
  // Android's own back button: first the keyboard, then the screen.
  adb('shell', 'input', 'keyevent', '4');
  await wait(1200);
  adb('shell', 'input', 'keyevent', '4');
  await wait(2000);
  check('back leads to the lab', await run(() => !!document.querySelector('main.lab')));

  // Build something.
  await tap('With Mags, step by step');
  await wait(3500);
  await tap('Touch bare metal');
  await wait(1500);
  await tap('Go on');
  await wait(1500);
  await tap('Processor');
  await wait(2500);
  await shot('build');
  adb('shell', 'input', 'keyevent', '4');
  await wait(2500);

  // One game.
  await tap('Crimp it');
  await wait(1500);
  await shot('crimp');
  adb('shell', 'input', 'keyevent', '4');
  await wait(1500);

  // The rest of the building.
  await run(() => document.querySelector('[data-guide="tab-you"]').click());
  await wait(3000);
  await shot('you');

  // The daily reminder. Android asks first.
  await tap('Settings');
  await wait(1000);
  await tap('20:30', '[role=radio]');
  await wait(2500);
  if (await press('permission_allow_button')) await wait(2000);
  check('the reminder is on', await run(() => JSON.parse(localStorage.getItem('off-and-on:progress')).settings.remind === '20:30'));
  const front = adb('shell', 'dumpsys', 'activity', 'activities').match(/(?:topResumedActivity|mResumedActivity)[^\n]*/)?.[0] ?? 'nothing';
  check('Android leaves the app in front', front.includes(APP), front.slice(0, 160));
  await shot('settings');
  await tap('Done');
  await wait(1000);
  await tap('Back up or restore');
  await wait(1000);
  await tap('Copy the text');
  check('the backup can be copied', (await text()).includes('Copied'));
  adb('shell', 'input', 'keyevent', '4');
  await wait(1000);

  // Eleven more floors. On each of them: say hello, open the first exercise, look at it, put it back.
  const tab = (id) => run((id) => document.querySelector(`[data-guide="tab-${id}"]`).click(), id);
  const putBack = async () => {
    await tap('Put it back', 'main.job .page-top button');
    await wait(900);
    await tap('Put it back', '[role=dialog] .key');
    await wait(1500);
  };
  /** Solves a job with code, the way a person does it who has read the solution. */
  const write = async (job) => {
    await tap(job.title, '.mission-list button');
    await wait(2500);
    for (const [name, code] of Object.entries(job.solution)) {
      if (Object.keys(job.solution).length > 1) await tap(name.replace(/^app\//, ''), '.code-tabs button');
      await run((code) => {
        const box = document.querySelector('.code-text textarea');
        Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(box, code);
        box.dispatchEvent(new Event('input', { bubbles: true }));
      }, code);
      await wait(800);
    }
    await until(`"${job.title}" passes its checks`, () => !!document.querySelector('.goal-done'));
    // What comes out of it has to be visible as well, not only correct.
    await tap('Page', '.code-tabs button');
    await wait(1500);
    await shot(job.id);
    await tap('Hand it in');
    await wait(2000);
    check(`${job.id} was handed in`, (await text()).includes('Perfect'));
    await tap('Back to the lab');
    await wait(1500);
  };
  const FLOORS = { callcenter: 'Call center', assistant: 'Virtual assistant', webdev: 'Web developer', network: 'Network engineer', books: 'Bookkeeper', security: 'Cybersecurity', office: 'Office admin', data: 'Data analyst', qa: 'QA tester', project: 'Project manager', founder: 'Entrepreneur' };
  for (const [id, name] of Object.entries(FLOORS)) {
    const pack = await careerFile(id);
    await tab('home');
    await wait(1800);
    await tap('', '.career-key');
    await wait(1500);
    await tap(name, '.floors button');
    await wait(1500);
    if (id === 'security') await shot('elevator');
    await tap('Start here', '.door .key');
    await wait(2500);
    await tap('Straight to Monday');
    await wait(1500);
    check(`${name} has a first week`, (await text()).includes(pack.week[0].title));
    await tab('lab');
    await wait(2000);
    await tap('', '.next-up');
    await wait(2500);
    const first = pack.practice[0].jobs[0];
    check(`${name} opens "${first.title}"`, await run((t) => document.querySelector('main.job h1')?.textContent === t && !!document.querySelector('main.job .program, main.job .call-program, main.job .page-body > :nth-child(2)'), first.title));
    await shot(id);
    await putBack();
    check(`${name} is quiet`, errors.length === 0, errors.splice(0).slice(0, 3).join(' | '));
    const jobs = pack.practice.flatMap((s) => s.jobs);
    if (id === 'webdev') for (const j of ['web-hello', 'web-propcard']) await write(jobs.find((x) => x.id === j));
    if (id === 'data') await write(jobs.find((x) => x.id === 'da-gsread'));
  }
  // A first morning up here: clock in, sit down, look at the desk, go home again.
  await tab('home');
  await wait(1800);
  await tap('Mon', '.days button');
  await wait(3500);
  await tap('Sit down');
  await wait(3000);
  check('jobs lie on the desk', await run(() => document.querySelectorAll('.work-card').length > 0));
  await shot('morning');
  adb('shell', 'input', 'keyevent', '4');
  await wait(1500);
  await shot('pause');
  await tap('Save and go to the time card');
  await wait(2000);

  // And down again.
  await tap('', '.career-key');
  await wait(1500);
  await tap('Tech support', '.floors button');
  await wait(1500);
  await tap('Go in', '.door .key');
  await wait(2500);
  await tab('home');
  await wait(2500);
  await tap('Mon');
  await wait(3500);
  await tap('Sit down');
  await wait(3000);
  await shot('monday');

  // The first call, and the two buttons that once left an empty screen behind.
  const alive = () => run(() => document.querySelectorAll('#root *').length > 40 && !document.querySelector('[role=dialog]'));
  await tap('Cora Dizon', '.ticket-card');
  await tap('One person, Slowed down');
  await tap('Pick up');
  await wait(2500);
  await tap('When did you last restart it?');
  await wait(1500);
  await tap('Open the whole conversation');
  await wait(1000);
  await shot('conversation');
  await tap('Back to work');
  check('back to work from the conversation', await alive());
  await tap('Pause');
  await wait(800);
  await tap('Back to work');
  check('back to work from the coffee break', await alive());
  await tap('When did it start?');
  await wait(1200);
  check('the call goes on', await alive());
  await shot('call');

  // Put away in the middle of a shift, and back again.
  adb('shell', 'input', 'keyevent', '3');
  await wait(1500);
  adb('shell', 'am', 'force-stop', APP);
  await wait(1500);
  check('nothing broke on the way', errors.length === 0, errors.slice(0, 3).join(' | '));
  adb('shell', 'am', 'start', '-W', '-n', `${APP}/.MainActivity`);
  socket = undefined;
  await connect();
  await until('it starts again', () => document.documentElement.dataset.ready === 'true' && document.body.innerText.includes('Week 1'));
  await wait(2500);
  const saved = await run(() => JSON.parse(localStorage.getItem('off-and-on:progress')));
  check('progress is still there', saved.toured === true && !!saved.tickets['black-screen'] && !!saved.missions === true, `${saved.coins} coins`);
  await shot('again');

  // Tomorrow evening. Only the clock is turned, the rest is up to Android.
  adb('shell', 'input', 'keyevent', '3');
  adb('root');
  adb('wait-for-device');
  adb('shell', 'settings', 'put', 'global', 'auto_time', '0');
  const [y, m, d] = adb('shell', 'date', '+%Y-%m-%d').split('-').map(Number);
  const next = new Date(Date.UTC(y, m - 1, d + 1));
  const two = (n) => String(n).padStart(2, '0');
  adb('shell', 'date', `${two(next.getUTCMonth() + 1)}${two(next.getUTCDate())}2031${next.getUTCFullYear()}.00`);
  let note = '';
  for (let i = 0; i < 60 && !note; i++) {
    await wait(3000);
    note = adb('shell', 'dumpsys', 'notification', '--noredact').match(new RegExp(`pkg=${APP}[\\s\\S]*?android\\.title=\\w+ \\(([^)]*)\\)`))?.[1] ?? '';
  }
  check('the reminder comes', !!note, note || adb('shell', 'dumpsys', 'alarm').split('\n').filter((l) => l.includes(APP)).slice(0, 6).join(' | '));
  adb('shell', 'cmd', 'statusbar', 'expand-notifications');
  await wait(2500);
  await shot('reminder');
} catch (e) {
  check('the whole way', false, e.message);
  await shot('stopped').catch(() => undefined);
}

check('the app is alive', !!adb('shell', 'pidof', APP));
const crash = adb('logcat', '-d', '-b', 'crash');
check('no crash', !crash.includes(APP), crash.slice(0, 600));
if (errors.length) console.log(errors.slice(0, 8).join('\n'));
console.log(problems.length ? `\n${problems.length} problems: ${problems.join(', ')}` : '\nEverything worked.');
process.exit(problems.length ? 1 : 0);
