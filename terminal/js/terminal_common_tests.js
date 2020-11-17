// Copyright 2020 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview unit tests for terminal_common.js
 */

import {DEFAULT_BACKGROUND_COLOR, DEFAULT_FONT_SIZE, SUPPORTED_FONT_FAMILIES,
  SUPPORTED_FONT_SIZES, ActiveTerminalTracker, definePrefs, fontFamilyToCSS,
  normalizePrefsInPlace, setUpTitleHandler} from './terminal_common.js';

const fontFamilies = Array.from(SUPPORTED_FONT_FAMILIES.keys());

describe('terminal_common_tests.js', () => {
  let preferenceManager;
  const mockTabsController = new MockTabsController();

  beforeEach(() => {
    // Mock chrome.tabs because we will use ActiveTerminalTracker.
    mockTabsController.start();
    window.localStorage.clear();
    ActiveTerminalTracker.resetInstancePromiseForTesting();

    preferenceManager = new lib.PreferenceManager(new lib.Storage.Memory());
    preferenceManager.definePreference('font-family', 'invalid');
  });

  afterEach(() => {
    mockTabsController.stop();
  });

  it('normalizePrefsInPlace', () => {
    function assertNormalizationResult(pref, before, after) {
      preferenceManager.set(pref, before);
      definePrefs(preferenceManager);
      normalizePrefsInPlace(preferenceManager);
      assert.equal(preferenceManager.get(pref), after);
    }

    assertNormalizationResult('font-family', 'invalid', fontFamilyToCSS(
        fontFamilies[0]));
    assertNormalizationResult('font-family', fontFamilies[1],
        fontFamilyToCSS(fontFamilies[1]));
    assertNormalizationResult('font-family', fontFamilyToCSS(fontFamilies[1]),
        fontFamilyToCSS(fontFamilies[1]));
    // Select first valid font if it is a list
    assertNormalizationResult('font-family',
        `invalid, ${fontFamilies[1]}, ${fontFamilies[0]}`,
        fontFamilyToCSS(fontFamilies[1]));

    assertNormalizationResult('font-size', 1000, DEFAULT_FONT_SIZE);
    assertNormalizationResult('font-size', SUPPORTED_FONT_SIZES[0],
        SUPPORTED_FONT_SIZES[0]);

    assertNormalizationResult(
        'background-color', 'invalid', DEFAULT_BACKGROUND_COLOR);
    // Background color's alpha should be reset to 1
    assertNormalizationResult(
        'background-color', '#01020310', '#010203');
    assertNormalizationResult(
        'background-color', 'rgba(1, 2, 3, 0.5)', '#010203');
  });

  it('setUpTitleHandler-when-no-cache', async () => {
    window.localStorage.removeItem('cachedInitialTitle');
    document.title = 'test title';

    const tracker = await ActiveTerminalTracker.get();
    let trackerUpdateCount = 0;
    tracker.maybeUpdateWindowActiveTerminal = () => trackerUpdateCount++;

    const stopHandler = await setUpTitleHandler();

    assert.equal(document.title, 'test title',
        'no cache, title should not change');
    assert.isNull(window.localStorage.getItem('cachedInitialTitle'));

    document.title = 'test title 2';
    await Promise.resolve();
    assert.equal(trackerUpdateCount, 1);

    assert.equal(window.localStorage.getItem('cachedInitialTitle'),
        'test title 2');

    document.title = 'test title 3';
    await Promise.resolve();
    assert.equal(window.localStorage.getItem('cachedInitialTitle'),
        'test title 2',
        'only the first changed title should be written to the cache');
    assert.equal(trackerUpdateCount, 2);

    stopHandler();
  });

  it('setUpTitleHandler-when-has-cache', async () => {
    window.localStorage.setItem('cachedInitialTitle', 'cached title');
    document.title = 'test title';

    const tracker = await ActiveTerminalTracker.get();
    let trackerUpdateCount = 0;
    tracker.maybeUpdateWindowActiveTerminal = () => trackerUpdateCount++;

    const stopHandler = await setUpTitleHandler();

    assert.equal(document.title, 'cached title',
        'title should be set to cache');

    await Promise.resolve();
    assert.equal(window.localStorage.getItem('cachedInitialTitle'),
        'cached title');

    document.title = 'test title 2';
    await Promise.resolve();
    assert.equal(window.localStorage.getItem('cachedInitialTitle'),
        'test title 2');
    assert.equal(trackerUpdateCount, 1);

    document.title = 'test title 3';
    await Promise.resolve();
    assert.equal(window.localStorage.getItem('cachedInitialTitle'),
        'test title 2',
        'only the first changed title should be written to the cache');
    assert.equal(trackerUpdateCount, 2);

    stopHandler();
  });

  describe('ActiveTerminalTracker', () => {
    function checkWindowActiveTerminal(tracker, terminalId) {
      assert.deepEqual(tracker.getWindowActiveTerminal(), {
        tabId: mockTabsController.currentTab.id,
        terminalId,
        title: document.title,
      });
    }

    it('get()', async () => {
      const tracker1 = ActiveTerminalTracker.get();
      const tracker2 = ActiveTerminalTracker.get();
      // They should be equal since we use singleton.
      assert.equal(await tracker1, await tracker2);
    });

    // Test that the active terminal is updated when terminalId has been set and
    // it is active.
    it('maybeUpdateWindowActiveTerminal()', async () => {
      const tracker = await ActiveTerminalTracker.get();
      window.localStorage.removeItem(tracker.key);

      tracker.terminalId_ = 'terminalId-123';
      tracker.active_ = false;
      tracker.maybeUpdateWindowActiveTerminal();
      assert.isNull(tracker.getWindowActiveTerminal());

      tracker.terminalId_ = null;
      tracker.active_ = true;
      tracker.maybeUpdateWindowActiveTerminal();
      assert.isNull(tracker.getWindowActiveTerminal());

      tracker.terminalId_ = 'terminalId-123';
      tracker.active_ = true;
      tracker.maybeUpdateWindowActiveTerminal();
      checkWindowActiveTerminal(tracker, 'terminalId-123');
    });

    it('updates when set terminalId', async () => {
      const tracker = await ActiveTerminalTracker.get();
      window.localStorage.removeItem(tracker.key);

      tracker.terminalId = 'terminalId-123';
      checkWindowActiveTerminal(tracker, 'terminalId-123');
    });

    it('onTabActivated_()', async () => {
      const tracker = await ActiveTerminalTracker.get();
      window.localStorage.removeItem(tracker.key);

      const tabId = mockTabsController.currentTab.id;
      const windowId = mockTabsController.currentTab.windowId;

      tracker.active_ = true;
      tracker.terminalId_ = 'terminalId-123';

      // Current window focus another tab.
      tracker.onTabActivated_({tabId: tabId + 1, windowId});
      assert.isFalse(tracker.active_);
      assert.isNull(tracker.getWindowActiveTerminal());

      // Current window focus current tab.
      tracker.onTabActivated_({tabId, windowId});
      assert.isTrue(tracker.active_);
      checkWindowActiveTerminal(tracker, 'terminalId-123');

      // Another window focus some tab, which should have no effect.
      tracker.onTabActivated_({tabId: tabId + 2, windowId: windowId + 1});
      assert.isTrue(tracker.active_);
    });

    it('onUnload_() clears storage if it stores current tab', async () => {
      const tracker = await ActiveTerminalTracker.get();
      const tabId = mockTabsController.currentTab.id;

      window.localStorage.setItem(tracker.key, JSON.stringify({tabId}));
      tracker.onUnload_();
      assert.isNull(tracker.getWindowActiveTerminal());

      window.localStorage.setItem(tracker.key, JSON.stringify(
          {tabId: tabId + 1}));
      tracker.onUnload_();
      assert.isNotNull(tracker.getWindowActiveTerminal());
    });
  });
});
