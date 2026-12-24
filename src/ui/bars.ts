import { Capacitor, SystemBarType, SystemBars, SystemBarsStyle } from '@capacitor/core';

const last: Partial<Record<SystemBarType, boolean>> = {};

function paint(bar: SystemBarType, dark: boolean) {
  if (!Capacitor.isNativePlatform() || last[bar] === dark) return;
  last[bar] = dark;
  void SystemBars.setStyle({ bar, style: dark ? SystemBarsStyle.Dark : SystemBarsStyle.Light }).catch(() => undefined);
}

/** Pixels behind the clock, and behind the buttons of the phone. On older phones the app ends below the clock, so both are 0. */
export function insets(): [top: number, bottom: number] {
  const style = getComputedStyle(document.documentElement);
  const of = (name: string) => Number.parseFloat(style.getPropertyValue(name)) || 0;
  return [of('--safe-t'), of('--safe-b')];
}

/** White icons on dark ground and the other way round, for the clock on top and the bar at the bottom. */
export function setBars(topIsDark: boolean, bottomIsDark: boolean) {
  // What is behind the clock when the app ends below it is always light.
  const [top, bottom] = insets();
  paint(SystemBarType.StatusBar, topIsDark && top > 0);
  paint(SystemBarType.NavigationBar, bottomIsDark && bottom > 0);
}
