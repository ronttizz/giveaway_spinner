/**
 * Current language. English by default; the user's choice is remembered on
 * this device (localStorage is fine for one tiny setting).
 *
 * Usage in a component:
 *   import { i18n } from './lib/i18n/i18n.svelte';
 *   <h1>{i18n.t.appTitle}</h1>
 *   <p>{i18n.t.participantsTitle(42)}</p>
 *
 * Because `locale` is $state and `t` is $derived from it, every component
 * re-renders with the new text as soon as the language changes.
 */
import { dictionaries, type Locale } from './messages';

const STORAGE_KEY = 'giveaway-spinner:locale';

function loadLocale(): Locale {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'en' || saved === 'fi') return saved;
  } catch {
    // Storage blocked (e.g. some private modes): just use the default.
  }
  return 'en';
}

class I18n {
  locale = $state<Locale>(loadLocale());
  t = $derived(dictionaries[this.locale]);

  setLocale(locale: Locale) {
    this.locale = locale;
    document.documentElement.lang = locale; // screen readers use this for pronunciation
    try {
      localStorage.setItem(STORAGE_KEY, locale);
    } catch {
      // ignore
    }
  }
}

export const i18n = new I18n();
document.documentElement.lang = i18n.locale;
