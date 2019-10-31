// Copyright 2019 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview Terminal Display Manager Element unit tests.
 */

import {TerminalDisplayManagerElement as Element} from
    './terminal_display_manager.js';

describe('terminal_display_manager_tests.js', () => {
  afterEach(function() {
    document.querySelectorAll(Element.is)
        .forEach(el => el.parentNode.removeChild(el));
  });

  it('is-transparent-to-contents-when-disabled', async function() {
    const el = document.createElement(Element.is);
    el.setAttribute('enabled', false);
    const contents = document.createElement('div');
    contents.id = 'contents';
    el.appendChild(contents);
    document.body.appendChild(el);

    await el.updateComplete;

    assert(document.getElementById('contents'));
  });
});
