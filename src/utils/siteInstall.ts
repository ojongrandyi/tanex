// "Get the app" on the public site: the browser's own install prompt (Chrome/Edge/Samsung on Android)
// or, on iPhone/iPad Safari (Apple allows no install prompt), the Add to Home Screen steps.
// Where the browser offers neither, the button shows the manual steps. It is hidden once installed.
// The listener is registered when this module loads so an early prompt event is not missed.
// The console and courier app have their own installer (src/courier/pwa.ts).
import { useSyncExternalStore } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export type InstallMode = 'prompt' | 'ios' | 'manual' | 'none';

let installEvent: BeforeInstallPromptEvent | null = null;
let installed = false;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((fn) => fn());

const isBrowser = typeof window !== 'undefined';

function isStandalone(): boolean {
  if (!isBrowser) return false;
  return window.matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
}

function isIosSafari(): boolean {
  if (!isBrowser) return false;
  const ua = navigator.userAgent;
  const ios = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  // Other iOS browsers (Chrome, Firefox, Edge) cannot add to the home screen.
  return ios && /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua);
}

if (isBrowser) {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    installEvent = e as BeforeInstallPromptEvent;
    notify();
  });
  window.addEventListener('appinstalled', () => {
    installEvent = null;
    installed = true;
    notify();
  });
}

function getMode(): InstallMode {
  if (installed || isStandalone()) return 'none';
  if (installEvent) return 'prompt';
  if (isIosSafari()) return 'ios';
  // No install prompt offered (desktop, or the browser is not ready yet): show the manual steps.
  return 'manual';
}

function subscribe(fn: () => void): () => void {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
}

export function useInstallMode(): InstallMode {
  return useSyncExternalStore(subscribe, getMode, () => 'none' as InstallMode);
}

export async function promptSiteInstall(): Promise<void> {
  const e = installEvent;
  if (!e) return;
  await e.prompt();
  await e.userChoice.catch(() => null);
  installEvent = null;
  notify();
}
