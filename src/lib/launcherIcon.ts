import { Capacitor, registerPlugin } from '@capacitor/core';
import type { ServerMode } from '../components/ServerModal';

type LauncherIconPluginType = {
  setIcon: (options: { server: ServerMode }) => Promise<void>;
};

const LauncherIcon = registerPlugin<LauncherIconPluginType>('LauncherIcon');

export async function switchAppLauncherIcon(server: ServerMode): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  try {
    await LauncherIcon.setIcon({ server });
  } catch {
    // Ignore if plugin is unavailable on non-Android platforms
  }
}
