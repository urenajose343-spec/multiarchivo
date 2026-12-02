/**
 * Screen Wake Lock API
 * Prevents screen timeout during file transfers (vital for iOS Safari and mobile devices)
 */

let wakeLockSentinel: any = null;

export async function requestWakeLock(): Promise<boolean> {
  if (typeof navigator === 'undefined' || !('wakeLock' in navigator)) {
    return false;
  }
  try {
    const nav = navigator as any;
    wakeLockSentinel = await nav.wakeLock.request('screen');
    wakeLockSentinel.addEventListener('release', () => {
      wakeLockSentinel = null;
    });
    return true;
  } catch (err) {
    console.debug('Screen Wake Lock request non-critical failure:', err);
    return false;
  }
}

export function releaseWakeLock(): void {
  try {
    if (wakeLockSentinel) {
      wakeLockSentinel.release();
      wakeLockSentinel = null;
    }
  } catch {
    // ignore
  }
}
