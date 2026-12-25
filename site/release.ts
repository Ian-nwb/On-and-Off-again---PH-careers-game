/** Asks GitHub which version is the newest one. If nobody answers, the page already knows a good link. */
interface Release {
  tag_name: string;
  draft: boolean;
  prerelease: boolean;
  assets: { name: string; size: number; browser_download_url: string }[];
}
const { repo } = document.body.dataset as { repo: string };
const ua = navigator.userAgent;
const android = /Android/i.test(ua);
/** Browsers inside of other apps that do not let anybody download an app. */
const INSIDE: [RegExp, string][] = [
  [/Messenger|MessengerForiOS|FB_IAB\/MESSENGER|FB_IAB\/Orca/i, 'Messenger'],
  [/Instagram/i, 'Instagram'],
  [/FBAN|FBAV|FB_IAB/i, 'Facebook'],
  [/musical_ly|BytedanceWebview|TikTok/i, 'TikTok'],
  [/\bLine\//i, 'Line'],
  [/Viber/i, 'Viber'],
];

export async function release() {
  help();
  try {
    const r = await fetch(`https://api.github.com/repos/${repo}/releases?per_page=6`, { headers: { accept: 'application/vnd.github+json' } });
    if (!r.ok) return;
    for (const x of (await r.json()) as Release[]) {
      const apk = !x.draft && !x.prerelease && x.assets.find((a) => a.name.endsWith('.apk'));
      if (!apk) continue;
      for (const a of document.querySelectorAll<HTMLAnchorElement>('[data-apk]')) a.href = apk.browser_download_url;
      document.querySelector('#size')!.textContent = `Version ${x.tag_name.replace(/^v/, '')}, ${(apk.size / 1048576).toFixed(1)} MB`;
      return;
    }
  } catch {
    // Offline, or too many visitors behind one address. The link on the page works anyway.
  }
}

function help() {
  const box = document.querySelector<HTMLElement>('#trapped')!;
  const app = INSIDE.find(([re]) => re.test(ua))?.[1];
  if (app && android) {
    const a = document.createElement('a');
    a.href = `intent://${location.host}${location.pathname}#get#Intent;scheme=https;package=com.android.chrome;end`;
    a.textContent = 'Open this page in Chrome';
    box.append(`You are inside ${app}, and ${app} does not let you download apps. `, a, '. If that does nothing, use the menu at the top right.');
    box.hidden = false;
  } else if (/iPhone|iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) {
    box.textContent = 'This is an Android app, so it does not run on your device. Send the link to somebody who has an Android phone.';
    box.hidden = false;
  } else if (!android && window === window.top && matchMedia('(min-width: 900px) and (pointer: fine)').matches) {
    void import('uqr').then(({ renderSVG }) => {
      const code = document.querySelector<HTMLElement>('#code')!;
      code.querySelector('div')!.innerHTML = renderSVG(`${location.origin}${location.pathname}#get`, { border: 0, blackColor: '#1b1e3c' });
      code.hidden = false;
    });
  }
}
