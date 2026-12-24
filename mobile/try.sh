#!/usr/bin/env bash
# Starts the APK on a running emulator, turns the game off and on again, and looks at the result.
set -euo pipefail

app=com.centaim.offandon
adb install -r off-and-on-again.apk
adb logcat -c
adb shell am start -W -n "$app/.MainActivity"
sleep 45
adb exec-out screencap -p > screen-1.png

size=$(adb shell wm size | grep -oE '[0-9]+x[0-9]+' | tail -1)
x=$((${size%x*} / 2))
y=$((${size#*x} * 78 / 100))
adb shell input tap "$x" "$y"
sleep 6
adb shell input tap "$x" "$y"
sleep 15
adb exec-out screencap -p > screen-2.png

adb shell pidof "$app"
if adb logcat -d -b crash | grep -q "$app"; then
  adb logcat -d -b crash
  exit 1
fi

pip install --quiet --break-system-packages pillow
python3 - <<'PY'
import base64, io, sys
from PIL import Image

def share(img, test):
    px = list(img.convert('RGB').resize((90, 195)).getdata())
    return sum(1 for p in px if test(*p)) / len(px)

ok = True
for name, what, test, least in [
    ('screen-1.png', 'the red switch', lambda r, g, b: r > 220 and g < 120 and 60 < b < 160, 0.03),
    ('screen-2.png', 'the blue button', lambda r, g, b: b > 200 and r < 90 and g < 150, 0.01),
]:
    img = Image.open(name)
    found = share(img, test)
    print(f'{name}: {img.size}, {what} covers {found:.1%}')
    ok &= found >= least
    # A small copy for the log, so nobody has to download anything to see it.
    small = io.BytesIO()
    img.convert('RGB').resize((270, round(270 * img.height / img.width))).save(small, 'JPEG', quality=60)
    print(f'::group::{name} as base64\n{base64.b64encode(small.getvalue()).decode()}\n::endgroup::')
sys.exit(0 if ok else 1)
PY
