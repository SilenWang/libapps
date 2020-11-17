// Copyright 2020 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview Common code for terminal and it settings page.
 */

// TODO(lxj@google.com) Move code duplicated in both terminal and settings here.

// The value of an entry is true if it is a web font from fonts.google.com,
// otherwise it is a local font. Note that the UI shows the fonts in the same
// order as the entries'.
//
// @type {!Map<string, boolean>}
export const SUPPORTED_FONT_FAMILIES = new Map([
  // The first font is the default font. It must be a local font.
  ['Noto Sans Mono', false],
  ['Cousine', false],
  ['Roboto Mono', true],
  ['Inconsolata', true],
  ['Source Code Pro', true],
]);
export const DEFAULT_FONT_FAMILY = SUPPORTED_FONT_FAMILIES.keys().next().value;
export const SUPPORTED_FONT_SIZES = [10, 11, 12, 13, 14, 16, 18, 20];
// Numeric chrome version (e.g. 78). `null` if fail to detect.
export const CHROME_VERSION = (function() {
  const matches = navigator.userAgent.match(/Chrome\/(\d+)/);
  if (matches) {
    return parseInt(matches[1], 10);
  }
  return null;
})();

/** @type {!Array<string>} */
export const DEFAULT_ANSI_COLORS = [
  '#3C4043',
  '#F28B82',
  '#137356',
  '#E37400',
  '#8AB4F8',
  '#EE5FFA',
  '#03BFC8',
  '#FFFFFF',
  '#9AA0A6',
  '#F6AEA9',
  '#87FFC5',
  '#FDD663',
  '#AECBFA',
  '#F4B5FB',
  '#80F9F9',
  '#F8F9FA',
];
export const DEFAULT_BACKGROUND_COLOR = '#202124';
export const DEFAULT_BACKGROUND_SIZE = '100% 100%';
export const DEFAULT_FOREGROUND_COLOR = '#FFFFFF';
export const DEFAULT_CURSOR_COLOR = '#669DF680';
export const DEFAULT_FONT_SIZE = 13;
export const DEFAULT_SCREEN_PADDING_SIZE = 8;
export const DEFAULT_THEME = 'dark';

/**
 * Convert a font family to a CSS string.
 *
 * @param {string} fontFamily one of the font in SUPPORTED_FONT_FAMILIES.
 * @return {string}
 */
export function fontFamilyToCSS(fontFamily) {
  if (fontFamily === DEFAULT_FONT_FAMILY) {
    return `'${fontFamily}', 'Powerline For ${fontFamily}'`;
  }
  return `'${fontFamily}', 'Powerline For ${fontFamily}', ` +
      `'${DEFAULT_FONT_FAMILY}'`;
}

/**
 * Normalize a css font family string and return one of the font family in
 * SUPPORTED_FONT_FAMILIES.
 *
 * @param {string} cssFontFamily The css font family string.
 * @return {string} The normalized font.
 */
export function normalizeCSSFontFamily(cssFontFamily) {
  for (let fontFamily of cssFontFamily.split(',')) {
    // The regex can never fail, so it is safe to just use the result.
    fontFamily = fontFamily.match(/^\s*['"]?(.*?)['"]?\s*$/)[1];
    if (SUPPORTED_FONT_FAMILIES.has(fontFamily)) {
      return fontFamily;
    }
  }
  return DEFAULT_FONT_FAMILY;
}

/**
 * Define prefs for terminal which are not used by hterm, or that have a
 * different default.
 *
 * @param {!lib.PreferenceManager} prefs The preference manager.
 */
export function definePrefs(prefs) {
  // Set terminal default overrides from hterm.
  prefs.definePreference('audible-bell-sound', '');
  prefs.definePreference('background-color', DEFAULT_BACKGROUND_COLOR);
  prefs.definePreference('background-size', DEFAULT_BACKGROUND_SIZE);
  prefs.definePreference('cursor-color', DEFAULT_CURSOR_COLOR);
  prefs.definePreference('color-palette-overrides', DEFAULT_ANSI_COLORS);
  prefs.definePreference('font-family', fontFamilyToCSS(DEFAULT_FONT_FAMILY));
  prefs.definePreference('font-size', DEFAULT_FONT_SIZE);
  prefs.definePreference('foreground-color', DEFAULT_FOREGROUND_COLOR);
  prefs.definePreference('pass-alt-number', false);
  prefs.definePreference('pass-ctrl-number', false);
  prefs.definePreference('pass-ctrl-tab', true);
  prefs.definePreference('screen-padding-size', DEFAULT_SCREEN_PADDING_SIZE);
  prefs.definePreference('theme', DEFAULT_THEME);
  prefs.definePreference('theme-variations', {});
}

/**
 * Make sure preference values are valid.
 *
 * @param {!lib.PreferenceManager} prefs The preference manager.
 */
export function normalizePrefsInPlace(prefs) {

  prefs.set('font-family', fontFamilyToCSS(normalizeCSSFontFamily(
      /** @type {string} */(prefs.get('font-family')))));

  if (!SUPPORTED_FONT_SIZES.includes(prefs.get('font-size'))) {
    prefs.set('font-size', DEFAULT_FONT_SIZE);
  }

  // Remove alpha from background-color.
  const backgroundColor = lib.colors.normalizeCSS(
      /** @type {string} */(prefs.get('background-color')));
  if (!backgroundColor) {
    // The color value is invalid.
    prefs.reset('background-color');
  } else {
    // Store uppercase hex to help detect when a value is set to default.
    const rgb = lib.colors.setAlpha(backgroundColor, 1);
    prefs.set('background-color', lib.colors.rgbToHex(rgb).toUpperCase());
  }
}

/**
 * Load a web font into a document object.
 *
 * @param {!Document} document The document to load the web font into.
 * @param {string} fontFamily The font family to load.
 * @param {?string=} link_id The id for the <link> element. Existing element
 *     with the same id will be removed first. If this is not specified, a
 *     default value will be used.
 * @return {!Promise<boolean>} Reject if cannot load the font. Otherwise, it
 *     resolves to a boolean indicating whether the font is a web font or not.
 */
export function loadWebFont(document, fontFamily, link_id) {
  return new Promise((resolve, reject) => {
    link_id = link_id || 'terminal:web-font-link';
    if (!SUPPORTED_FONT_FAMILIES.get(fontFamily)) {
      // Not a web font.
      resolve(false);
      return;
    }

    const head = document.querySelector('head');
    let link = head.querySelector(`#${CSS.escape(link_id)}`);
    if (link) {
      link.remove();
    }
    link = document.createElement('link');
    link.id = link_id;
    link.href = `https://fonts.googleapis.com/css2?family=` +
        `${encodeURIComponent(fontFamily)}&display=swap`;
    link.rel = 'stylesheet';
    link.addEventListener('load', async () => {
      // 'X' is the character of which hterm measures the size. For the font
      // size, the default one is used because it probably does not matter.
      const fonts = await document.fonts.load(
          `${DEFAULT_FONT_SIZE}px "${fontFamily}"`, 'X');
      if (fonts.length === 0) {
        reject(new Error('Unable to load fonts'));
      } else {
        resolve(true);
      }
    });
    link.addEventListener('error',
        () => reject(new Error('Unable to load css')));
    head.appendChild(link);
  });
}

/**
 * Load local Powerline web fonts.
 *
 * @param {!Document} document The document to load into.
 */
export function loadPowerlineWebFonts(document) {
  const style = document.createElement('style');
  style.textContent = Array.from(SUPPORTED_FONT_FAMILIES.keys()).map((f) => `
      @font-face {
        font-family: 'Powerline For ${f}';
        src: url('../fonts/PowerlineFor${f.replace(/\s/g, '')}.woff2')
             format('woff2');
        font-weight: normal bold;
        unicode-range:
            U+2693,U+26A1,U+2699,U+270E,U+2714,U+2718,U+273C,U+279C,U+27A6,
            U+2B06-2B07,U+E0A0-E0D4;
      }
  `).join('');
  document.head.appendChild(style);
}

/**
 * @typedef {{
 *            tabId: number,
 *            terminalId: string,
 *            title: string,
 * }}
 */
let ActiveTerminalInfo;

// We should make this a static property of ActiveTerminalTracker, but the
// linter does not support it.
let activeTerminalTrackerInstancePromise_;

// This class tracks the active terminal for a window, which can have multiple
// tabs. Whenever the current tab becomes the active tab and the terminalId is
// set, this class will store an `ActiveTerminalInfo` object to localStorage
// with a key unique to the current window. Other tabs in the same window can
// use the same key to retrieve the active terminal info. Note that this class
// does not monitor the terminal's title, so `maybeUpdateWindowActiveTerminal()`
// need to be called whenever the title changes (see `setUpTitleHandler()`).
//
// TODO(lxj): we should use sharedWorker for this once it is ready for
// chrome-untrusted://.
export class ActiveTerminalTracker {
  /**
   * Gets the ActiveTerminalTracker singleton. Creates the singleton if it does
   * not exist.
   *
   * @return {!Promise<!ActiveTerminalTracker>}
   */
  static async get() {
    if (!activeTerminalTrackerInstancePromise_) {
      activeTerminalTrackerInstancePromise_ = new Promise((resolve) => {
        chrome.tabs.getCurrent(
            (tab) => resolve(new ActiveTerminalTracker(tab)));
      });
    }

    return activeTerminalTrackerInstancePromise_;
  }

  static resetInstancePromiseForTesting() {
    activeTerminalTrackerInstancePromise_ = undefined;
  }

  constructor(tab) {
    /** @public {!Tab} */
    this.tab = tab;
    /** @public {?ActiveTerminalInfo} */
    this.parentTerminal = this.getWindowActiveTerminal();
    /** @public {boolean} */
    this.active_ = this.tab.active;

    /** @public {?string} */
    this.terminalId_;

    chrome.tabs.onActivated.addListener((e) => this.onTabActivated_(e));
    window.addEventListener('unload', () => this.onUnload_());
  }

  get terminalId() {
    return this.terminalId_;
  }

  set terminalId(terminalId) {
    this.terminalId_ = terminalId;
    this.maybeUpdateWindowActiveTerminal();
  }

  get key() {
    return ActiveTerminalTracker.getKey(this.tab.windowId);
  }

  static getKey(windowId) {
    return `windowActiveTerminal-${windowId}`;
  }

  getWindowActiveTerminal() {
    const data = window.localStorage.getItem(this.key);
    if (data) {
      return JSON.parse(data);
    }
    return null;
  }

  maybeUpdateWindowActiveTerminal() {
    if (this.terminalId_ && this.active_) {
      window.localStorage.setItem(
          this.key,
          JSON.stringify({
            tabId: this.tab.id,
            terminalId: this.terminalId_,
            title: document.title,
          }));
    }
  }

  onTabActivated_({tabId, windowId}) {
    if (windowId === this.tab.windowId) {
      this.active_ = tabId === this.tab.id;
      this.maybeUpdateWindowActiveTerminal();
    }
  }

  onUnload_() {
    // The clean-up logic will not be run if `unload` event is not fired
    // (e.g. the user logs out without closing the window), in which case,
    // we will have some rubbish left in localStorage. This is not likely to
    // become a problem, and we will solve this when we migrate to
    // sharedWorker.
    const activeTerminal = this.getWindowActiveTerminal();
    if (activeTerminal && activeTerminal.tabId === this.tab.id) {
      window.localStorage.removeItem(this.key);
    }
  }

}

/**
 * Set up a title handler, which sets a proper document title before the
 * terminal is ready, and caches title for other terminals to use.
 *
 * @return {!Promise<function()>} return a function to stop the handler. This is
 *     mainly for testing.
 */
export async function setUpTitleHandler() {
  const tracker = await ActiveTerminalTracker.get();

  if (tracker.parentTerminal) {
    document.title = tracker.parentTerminal.title;
  } else {
    const title = window.localStorage.getItem('cachedInitialTitle');
    if (title !== null) {
      document.title = title;
    }
  }

  let isFirstTitle = true;
  const observer = new MutationObserver(function(mutations, observer) {
    if (isFirstTitle && !tracker.parentTerminal) {
      window.localStorage.setItem('cachedInitialTitle',
          mutations[0].target.textContent);
    }
    isFirstTitle = false;
    tracker.maybeUpdateWindowActiveTerminal();
  });
  observer.observe(document.querySelector('title'), {childList: true});
  return () => observer.disconnect();
}

/**
 * Re-dispatch an event on the element.
 *
 * @param {!HTMLElement} element
 * @param {!Event} event
 */
export function redispatchEvent(element, event) {
    element.dispatchEvent(new event.constructor(event.type, event));
}
