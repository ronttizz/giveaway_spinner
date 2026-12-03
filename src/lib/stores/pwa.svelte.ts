/**
 * Offline support (service worker) status, for the update banner.
 *
 * - offlineReady: true the first time the app has finished saving itself for
 *   offline use on this device. Shown once as a reassurance.
 * - needRefresh: a newer version has been published and downloaded. We never
 *   reload on our own (that could interrupt a draw); the user chooses when.
 *   Names and winners are kept across the update, because they live in
 *   IndexedDB, not in the app's files.
 *
 * In `npm run dev` the service worker is not active, so neither appears;
 * use `npm run build && npm run preview` to try them.
 */
import { registerSW } from 'virtual:pwa-register';

class PwaStore {
  offlineReady = $state(false);
  needRefresh = $state(false);
  #updateSW: ((reloadPage?: boolean) => Promise<void>) | undefined;

  init() {
    if (!('serviceWorker' in navigator)) return;
    this.#updateSW = registerSW({
      onOfflineReady: () => (this.offlineReady = true),
      onNeedRefresh: () => (this.needRefresh = true),
      onRegisterError: (err) => console.error('Offline support could not be enabled', err),
    });
  }

  /** Switches to the new version and reloads the page. */
  update() {
    void this.#updateSW?.(true);
  }

  dismiss() {
    this.offlineReady = false;
    this.needRefresh = false;
  }
}

export const pwa = new PwaStore();
