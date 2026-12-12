import { Capacitor, CapacitorHttp, registerPlugin, type PluginListenerHandle } from '@capacitor/core';

export const APP_VERSION = '1.3.14';
const GITHUB_LATEST_RELEASE_URL =
  'https://api.github.com/repos/chettaz0r/ccdhelper/releases/latest';

type AppUpdateNativePlugin = {
  downloadAndInstall(options: { url: string }): Promise<{
    started: boolean;
    needsPermission?: boolean;
    alreadyDownloading?: boolean;
  }>;
  setSystemBarsTheme(options: { theme: 'dark' | 'light' }): Promise<void>;
  addListener(
    eventName: 'updateProgress',
    listenerFunc: (data: { progress: number; downloadedBytes: number; totalBytes: number }) => void
  ): Promise<PluginListenerHandle>;
};

const AppUpdateNative = registerPlugin<AppUpdateNativePlugin>('AppUpdate');

export async function setNativeSystemBarsTheme(theme: 'dark' | 'light'): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  try {
    await AppUpdateNative.setSystemBarsTheme({ theme });
  } catch {
    // Ignore on unsupported platforms
  }
}

export async function downloadAndInstallApk(
  url: string,
  onProgress?: (percent: number) => void
): Promise<{ started: boolean; needsPermission?: boolean }> {
  if (!Capacitor.isNativePlatform()) {
    return { started: false };
  }

  let listener: PluginListenerHandle | null = null;
  if (onProgress) {
    listener = await AppUpdateNative.addListener('updateProgress', (data) => {
      if (typeof data.progress === 'number') {
        onProgress(data.progress);
      }
    });
  }

  try {
    return await AppUpdateNative.downloadAndInstall({ url });
  } finally {
    if (listener) {
      await listener.remove();
    }
  }
}

export type AppUpdateInfo = {
  hasUpdate: boolean;
  latestVersion: string;
  downloadUrl: string;
  releaseUrl: string;
  notes: string;
};

type GitHubAsset = {
  name?: string;
  browser_download_url?: string;
};

type GitHubReleaseResponse = {
  tag_name?: string;
  html_url?: string;
  body?: string;
  assets?: GitHubAsset[];
};

function parseVersionParts(raw: string): number[] {
  return raw
    .replace(/^v/i, '')
    .split('.')
    .map((part) => {
      const n = parseInt(part.replace(/[^0-9]/g, ''), 10);
      return Number.isFinite(n) ? n : 0;
    });
}

export function isNewerVersion(latest: string, current: string): boolean {
  const a = parseVersionParts(latest);
  const b = parseVersionParts(current);
  const len = Math.max(a.length, b.length);
  for (let i = 0; i < len; i += 1) {
    const av = a[i] ?? 0;
    const bv = b[i] ?? 0;
    if (av > bv) return true;
    if (av < bv) return false;
  }
  return false;
}

export async function checkGitHubAppUpdate(): Promise<AppUpdateInfo> {
  let payload: GitHubReleaseResponse;

  if (Capacitor.isNativePlatform()) {
    const res = await CapacitorHttp.get({
      url: GITHUB_LATEST_RELEASE_URL,
      headers: {
        Accept: 'application/vnd.github+json',
        'User-Agent': 'ccdhelper-android',
      },
    });
    if (res.status < 200 || res.status >= 300) {
      throw new Error(`HTTP ${res.status}`);
    }
    payload = (typeof res.data === 'string' ? JSON.parse(res.data) : res.data) as GitHubReleaseResponse;
  } else {
    const resp = await fetch(GITHUB_LATEST_RELEASE_URL, {
      headers: { Accept: 'application/vnd.github+json' },
    });
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    payload = (await resp.json()) as GitHubReleaseResponse;
  }

  const tag = (payload.tag_name ?? '').trim();
  const latestVersion = tag.replace(/^v/i, '') || APP_VERSION;
  const apkAsset = (payload.assets ?? []).find((a) =>
    (a.name ?? '').toLowerCase().endsWith('.apk')
  );
  const releaseUrl =
    payload.html_url ?? 'https://github.com/chettaz0r/ccdhelper/releases/latest';
  const downloadUrl = apkAsset?.browser_download_url ?? releaseUrl;

  return {
    hasUpdate: isNewerVersion(latestVersion, APP_VERSION),
    latestVersion,
    downloadUrl,
    releaseUrl,
    notes: (payload.body ?? '').trim(),
  };
}
