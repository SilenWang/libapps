// Copyright 2020 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

/**
 * @fileoverview Internal/advanced Secure Shell settings.
 */

/**
 * Container for all the dialog settings.
 */
nassh.InternalSettings = {};

/**
 * Show the internal settings page.
 */
nassh.InternalSettings.show = function() {
  for (const sheet of document.styleSheets) {
    for (const rule of sheet.rules) {
      if (rule.selectorText === '.internal-settings') {
        rule.style.display = 'block';
        break;
      }
    }
  }
};

/**
 * Handle internal settings clicks.
 *
 * @param {MouseEvent} e
 */
nassh.InternalSettings.click = function(e) {
  if (!(e.button === 0 && e.shiftKey && e.ctrlKey && !e.altKey && !e.metaKey)) {
    e.target.title = '🥅';
    return false;
  }

  // Remember the display for later.  But only on a per-device basis.
  localStorage.setItem('internal-settings-show', 'true');

  nassh.InternalSettings.show();
  nassh.PreferencesEditor.switchSettingsPage('internal');

  return false;
}

/**
 * Event when the window finishes loading.
 */
window.addEventListener('DOMContentLoaded', (event) => {
  document.getElementById('internal-link').onclick =
      nassh.InternalSettings.click.bind(this);

  // If it's been shown previously, keep showing it.
  if (localStorage.getItem('internal-settings-show') === 'true') {
    setTimeout(nassh.InternalSettings.show);
  }
});
