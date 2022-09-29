// Copyright 2020 The ChromiumOS Authors
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview unit tests for terminal_common.js
 */

import {DEFAULT_BACKGROUND_COLOR, delayedScheduler, definePrefs,
  fontFamilyToCSS, getSupportedFontFamilies, normalizeCSSFontFamily,
  normalizePrefsInPlace, sleep} from './terminal_common.js';

describe('terminal_common_tests.js', () => {
  beforeEach(function() {
    window.preferenceManager = new lib.PreferenceManager(
        new lib.Storage.Memory());
    window.preferenceManager.definePreference('font-family', 'invalid');
    window.preferenceManager.definePreference('terminal-emulator', 'xterm.js');
  });

  it('fontFamilyToCSS', function() {
    window.preferenceManager.set('terminal-emulator', 'xterm.js');
    let fonts = Array.from(getSupportedFontFamilies().keys());
    assert.equal(fonts.length, 29);
    assert.equal(fontFamilyToCSS(fonts[14]), `'Noto Sans Mono'`);
    assert.equal(fontFamilyToCSS(fonts[4]), `'Cousine', 'Noto Sans Mono'`);

    window.preferenceManager.set('terminal-emulator', 'hterm');
    fonts = Array.from(getSupportedFontFamilies().keys());
    assert.equal(fonts.length, 5);
    assert.equal(fontFamilyToCSS(fonts[0]),
        `'Noto Sans Mono', 'Powerline For Noto Sans Mono'`);
    assert.equal(fontFamilyToCSS(fonts[1]),
        `'Cousine', 'Powerline For Cousine', 'Noto Sans Mono'`);
  });

  it('normalizeCSSFontFamily', function() {
    const fonts = Array.from(getSupportedFontFamilies().keys());
    assert.equal(normalizeCSSFontFamily('invalid'), 'Noto Sans Mono');
    assert.equal(normalizeCSSFontFamily(fonts[1]), fonts[1]);
    assert.equal(normalizeCSSFontFamily(
        `invalid, ${fonts[1]}, ${fonts[0]}`), fonts[1]);
  });

  it('normalizePrefsInPlace', function() {
    const assertNormalizationResult = (pref, before, after) => {
      definePrefs(window.preferenceManager);
      window.preferenceManager.set(pref, before);
      normalizePrefsInPlace(window.preferenceManager);
      assert.equal(window.preferenceManager.get(pref), after);
    };

    assertNormalizationResult(
        'background-color', 'invalid', DEFAULT_BACKGROUND_COLOR);
    // Background color's alpha should be reset to 1
    assertNormalizationResult(
        'background-color', '#01020310', '#010203');
    assertNormalizationResult(
        'background-color', 'rgba(1, 2, 3, 0.5)', '#010203');
  });

  it('delayedScheduler', async function() {
    let counter = 0;
    const schedule = delayedScheduler(() => ++counter, 0);
    for (let i = 0; i < 10; ++i) {
      schedule();
    }
    assert.equal(counter, 0);

    await sleep(0);
    assert.equal(counter, 1);
  });

});
