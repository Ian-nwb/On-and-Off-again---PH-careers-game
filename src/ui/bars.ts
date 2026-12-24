import { Capacitor, SystemBarType, SystemBars, SystemBarsStyle } from '@capacitor/core';

const last: Partial<Record<SystemBarType, boolean>> = {};

function paint(bar: SystemBarType, dark: boolean) {
  if (!Capacitor.isNativePlatform() || last[bar] === dark) return;
  last[bar] = dark;
  void SystemBars.setStyle({ bar, style: dark ? SystemBarsStyle.Dark : SystemBarsStyle.Light }).catch(() => undefined);
}

/** On older phones the app ends below the clock, and what is behind the clock is always light. */
const inset = (side: 'top' | 'bottom') => Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue(`--safe-area-inset-${side}`)) > 0;

/** White icons on dark ground and the other way round, for the clock on top and the bar at the bottom. */
export function setBars(topIsDark: boolean, bottomIsDark: boolean) {
  paint(SystemBarType.StatusBar, topIsDark && inset('top'));
  paint(SystemBarType.NavigationBar, bottomIsDark && inset('bottom'));
}
