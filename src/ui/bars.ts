import { Capacitor, SystemBarType, SystemBars, SystemBarsStyle } from '@capacitor/core';

const last: Partial<Record<SystemBarType, boolean>> = {};

function paint(bar: SystemBarType, dark: boolean) {
  if (!Capacitor.isNativePlatform() || last[bar] === dark) return;
  last[bar] = dark;
  void SystemBars.setStyle({ bar, style: dark ? SystemBarsStyle.Dark : SystemBarsStyle.Light }).catch(() => undefined);
}

/** White icons on dark ground and the other way round, for the clock on top and the bar at the bottom. */
export function setBars(topIsDark: boolean, bottomIsDark: boolean) {
  paint(SystemBarType.StatusBar, topIsDark);
  paint(SystemBarType.NavigationBar, bottomIsDark);
}
