/**
 * Turns the project that `cap add android` generates into this app:
 * icon, splash colour, portrait, vibration, version and signing.
 * Runs in mobile/, right after `npx cap add android`.
 */
import { readFile, rm, writeFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';

const main = 'android/app/src/main';
const { version } = JSON.parse(await readFile('../package.json', 'utf8'));
const build = Number(process.env.GITHUB_RUN_NUMBER ?? 1);

/** Replaces text, and stops the build if a new Capacitor version has moved it. */
async function patch(file, pairs) {
  let text = await readFile(file, 'utf8');
  for (const [from, to] of pairs) {
    if (!text.includes(from)) throw new Error(`${file} does not contain: ${from}`);
    text = text.replace(from, () => to);
  }
  await writeFile(file, text);
}

await patch(`${main}/AndroidManifest.xml`, [
  ['android:launchMode="singleTask"', 'android:launchMode="singleTask"\n            android:screenOrientation="portrait"'],
  ['<uses-permission android:name="android.permission.INTERNET" />', '<uses-permission android:name="android.permission.INTERNET" />\n    <uses-permission android:name="android.permission.VIBRATE" />'],
]);

await patch('android/app/build.gradle', [
  ['versionCode 1\n', `versionCode ${build}\n`],
  ['versionName "1.0"', `versionName "${version}"`],
  [
    '    buildTypes {\n        release {\n            minifyEnabled true',
    `    signingConfigs {
        game {
            storeFile file(System.getenv('KEYSTORE_FILE') ?: '../../testing.keystore')
            storePassword System.getenv('KEYSTORE_PASSWORD') ?: 'offandon'
            keyAlias System.getenv('KEY_ALIAS') ?: 'game'
            keyPassword System.getenv('KEY_PASSWORD') ?: 'offandon'
        }
    }
    buildTypes {
        release {
            signingConfig signingConfigs.game
            minifyEnabled false`,
  ],
]);

await patch(`${main}/res/values/styles.xml`, [
  [
    '<item name="android:background">@drawable/splash</item>',
    `<item name="windowSplashScreenBackground">#ffd9c4</item>
        <item name="windowSplashScreenAnimatedIcon">@drawable/switch_icon</item>
        <item name="postSplashScreenTheme">@style/AppTheme.NoActionBar</item>`,
  ],
  // Older phones show the window behind the status bar. White would look like a mistake.
  ['<item name="android:background">@null</item>', '<item name="android:background">@null</item>\n        <item name="android:windowBackground">@color/morning</item>'],
]);
await patch(`${main}/res/values/ic_launcher_background.xml`, [['#FFFFFF', '#1b1e3c']]);
await writeFile(`${main}/res/values/colors.xml`, '<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="morning">#ffd9c4</color>\n</resources>\n');

// The rocker switch from src/app/icon.svg, centred in the safe zone of an adaptive icon.
const shapes = (dark, red, white) => `
        <path android:fillColor="${dark}" android:pathData="M16,16h32a8,8 0 0 1 8,8v16a8,8 0 0 1 -8,8h-32a8,8 0 0 1 -8,-8v-16a8,8 0 0 1 8,-8z" />
        <path android:fillColor="${red}" android:pathData="M12,24a5,5 0 0 1 5,-5l30,2a5,5 0 0 1 5,5v12a5,5 0 0 1 -5,5l-30,2a5,5 0 0 1 -5,-5z" />
        <path android:fillColor="${white}" android:pathData="M22.25,25a2.25,2.25 0 0 1 2.25,2.25v9.5a2.25,2.25 0 0 1 -4.5,0v-9.5a2.25,2.25 0 0 1 2.25,-2.25z" />
        <path android:strokeColor="${white}" android:strokeWidth="4.2" android:pathData="M41,26.5a5.5,5.5 0 1 1 0,11a5.5,5.5 0 1 1 0,-11z" />`;
const vector = (inner) => `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="108dp" android:height="108dp" android:viewportWidth="108" android:viewportHeight="108">
    <group android:scaleX="1.3" android:scaleY="1.3" android:translateX="12.4" android:translateY="12.4">${inner}
    </group>
</vector>
`;
await writeFile(`${main}/res/drawable/switch_icon.xml`, vector(shapes('#0d0f24', '#ff3d5e', '#ffffff')));

const adaptive = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/ic_launcher_background" />
    <foreground android:drawable="@drawable/switch_icon" />
</adaptive-icon>
`;
for (const name of ['ic_launcher', 'ic_launcher_round']) await writeFile(`${main}/res/mipmap-anydpi-v26/${name}.xml`, adaptive);

// The generated pictures are Capacitor's own logo. Android 8 and later only use the icon above.
for (const folder of await readdir(`${main}/res`)) {
  if (/^mipmap-(m|h|xh|xxh|xxxh)dpi$/.test(folder)) await rm(join(main, 'res', folder), { recursive: true });
  if (folder.startsWith('drawable')) {
    for (const f of await readdir(join(main, 'res', folder))) if (f === 'splash.png' || f.startsWith('ic_launcher')) await rm(join(main, 'res', folder, f));
  }
}
console.log(`Android project is ready: version ${version}, build ${build}`);
