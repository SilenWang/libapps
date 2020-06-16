// Copyright 2020 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview Common code for terminal and it settings page.
 */

// TODO(lxj@google.com) Move code duplicated in both terminal and settings here.

/** @type {!Array<string>} */
export const SUPPORTED_FONT_FAMILIES = [
  'Noto Sans Mono', // The first font is the default font.
  'Cousine',
  'DejaVu Sans Mono',
  'Roboto Mono',
  'Inconsolata',
  'Source Code Pro',
];
export const DEFAULT_FONT_FAMILY = SUPPORTED_FONT_FAMILIES[0];
export const SUPPORTED_FONT_SIZES = [10, 11, 12, 13, 14, 16, 18, 20];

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
 * Return PowerLine font name associated with specified font.
 *
 * @param {string} fontFamily one of the fonts in SUPPORTED_FONT_FAMILIES.
 * @return {string}
 */
function powerLineFontName(fontFamily) {
  return `PowerLine For ${fontFamily}`;
}

/**
 * Convert a font family to a CSS string.
 *
 * @param {string} fontFamily one of the font in SUPPORTED_FONT_FAMILIES.
 * @return {string}
 */
export function fontFamilyToCSS(fontFamily) {
  return `'${fontFamily}', '${powerLineFontName(fontFamily)}'`;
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
    if (SUPPORTED_FONT_FAMILIES.includes(fontFamily)) {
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
 * Load local web fonts.
 *
 * @param {!Document} document The document to load into.
 */
export function loadWebFonts(document) {
  const strip = (s) => s.replace(/\s/g, '');
  const style = document.createElement('style');
  style.textContent = SUPPORTED_FONT_FAMILIES.map((f) => `
    @font-face {
      font-family: '${f}';
      src: url('../fonts/${strip(f)}-Regular.woff2') format('woff2');
      font-weight: normal;
    }
    @font-face {
      font-family: '${f}';
      src: url('../fonts/${strip(f)}-Bold.woff2') format('woff2');
      font-weight: bold;
    }
    @font-face {
      font-family: '${powerLineFontName(f)}';
      src: url('../fonts/PowerLineFor${strip(f)}.woff2') format('woff2');
      unicode-range: U+2693,U+270E,U+2714,U+273C,U+2B06-2B07,U+E0A0-E0D4;
    }`).join('');
  document.head.appendChild(style);
}

/**
 * Add a listener to 'background-color' pref and set
 * <meta id='meta-theme-color' name='theme-color' content="#...">
 * to update tab and frame colors.
 *
 * @param {!lib.PreferenceManager} prefs The preference manager.
 * @param {boolean} updateBody Whether body background should be updated when
 *     background-color pref changes.
 */
export function watchBackgroundColor(prefs, updateBody) {
  prefs.addObserver('background-color', (color) => {
    document.getElementById('meta-theme-color')
        .setAttribute('content', /** @type {string} */ (color));
    if (updateBody) {
      document.body.style.backgroundColor = /** @type {string} */ (color);
    }
  });
}

/**
 * Set up a title cache handler, which sets the document title to the cached
 * value immediately if it exists, and set up a mutation observer to update the
 * cached value to the *first* new document title.
 */
export function setUpTitleCacheHandler() {
  const cacheTitle = window.localStorage.getItem('cachedTitle');
  if (cacheTitle !== null) {
    document.title = cacheTitle;
  }
  (new MutationObserver(function(mutations, observer) {
    observer.disconnect();
    window.localStorage.setItem('cachedTitle', mutations[0].target.textContent);
  })).observe(document.querySelector('title'), {childList: true});
}
