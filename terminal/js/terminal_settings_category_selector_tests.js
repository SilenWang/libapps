// Copyright 2019 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview Terminal Settings Category Selector Element unit tests.
 */

import {
  TerminalSettingsCategorySelectorElement,
} from './terminal_settings_category_selector.js';

describe('terminal_settings_category_selector_tests.js', () => {
  const categories = [
    {id: 'cat1', titleId: 'title1'},
    {id: 'cat2', titleId: 'title2'},
    {id: 'cat3', titleId: 'title3'},
  ];

  /**
   * @param {string} query
   * @param {?Element} element
   */
  const assertQueriedElementIs = (query, element) => {
    const elements = [...document.querySelectorAll(query)];
    assert.lengthOf(elements, 1);
    assert.equal(elements[0], element);
  };

  beforeEach(function() {
    this.categoryChanges = /** !Array<string> */ [];
    this.selectorEl = /** @type {!TerminalSettingsCategorySelectorElement} */ (
        document.createElement('terminal-settings-category-selector'));
    this.selectorEl.addEventListener('category-change',
        (e) => this.categoryChanges.push(e.detail.category));
    this.selectorEl.innerHTML = categories.map((category) => `
        <div id='${category.titleId}' data-name='${category.id}'>
          A Title
        </div>
    `).join('');

    this.isShowingFocusOutline = function() {
      return this.selectorEl.classList.contains('show-focus-outline');
    };

    document.body.append(this.selectorEl);
    return this.selectorEl.updateComplete;
  });

  afterEach(function() {
    document.body.removeChild(this.selectorEl);
  });

  it('sets-first-elements-active-attibute-on-first-render', function() {
    assert.isFalse(this.isShowingFocusOutline());
    assert.deepEqual(this.categoryChanges, [categories[0].id]);
    assertQueriedElementIs('[active]',
        document.getElementById(categories[0].titleId));
  });

  it('updates-elements-on-mousedown', async function() {
    const fakeClick = (index) => {
      // We don't care about other mouse event.
      document.getElementById(categories[index].titleId)
          .dispatchEvent(new KeyboardEvent('mousedown'));
      this.selectorEl.dispatchEvent(new FocusEvent('focusin'));
    };

    assert.deepEqual(this.categoryChanges, [categories[0].id]);
    assertQueriedElementIs('[active]',
        document.getElementById(categories[0].titleId));

    this.selectorEl.setShowFocusOutline_(true);
    fakeClick(1);
    await this.selectorEl.updateComplete;
    assert.deepEqual(this.categoryChanges,
        [categories[0].id, categories[1].id]);
    assertQueriedElementIs('[active]',
        document.getElementById(categories[1].titleId));
    assert.isFalse(this.isShowingFocusOutline());

    this.selectorEl.setShowFocusOutline_(true);
    fakeClick(2);
    await this.selectorEl.updateComplete;
    assert.deepEqual(this.categoryChanges,
        [categories[0].id, categories[1].id, categories[2].id]);
    assertQueriedElementIs('[active]',
        document.getElementById(categories[2].titleId));
    assert.isFalse(this.isShowingFocusOutline());
  });

  it('updates-elements-on-enter-and-space', async function() {
    assert.deepEqual(this.categoryChanges, [categories[0].id]);
    assertQueriedElementIs('[active]',
        document.getElementById(categories[0].titleId));

    this.selectorEl.setShowFocusOutline_(true);
    document.getElementById(categories[1].titleId)
        .dispatchEvent(
            new KeyboardEvent('keydown', {code: 'Space', bubbles: true}));
    await this.selectorEl.updateComplete;
    assert.deepEqual(this.categoryChanges,
        [categories[0].id, categories[1].id]);
    assertQueriedElementIs('[active]',
        document.getElementById(categories[1].titleId));
    assert.isFalse(this.isShowingFocusOutline());

    this.selectorEl.setShowFocusOutline_(true);
    document.getElementById(categories[2].titleId)
        .dispatchEvent(
            new KeyboardEvent('keydown', {code: 'Enter', bubbles: true}));
    await this.selectorEl.updateComplete;
    assert.deepEqual(this.categoryChanges,
        [categories[0].id, categories[1].id, categories[2].id]);
    assertQueriedElementIs('[active]',
        document.getElementById(categories[2].titleId));
    assert.isFalse(this.isShowingFocusOutline());
  });

  it('show-focus-outline-by-default-on-focus', async function() {
    this.selectorEl.setShowFocusOutline_(false);
    this.selectorEl.dispatchEvent(new FocusEvent('focusin'));
    this.isShowingFocusOutline(true);
  });
});
