// Copyright 2017 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

/**
 * @fileoverview: Initial devtools panel launch logic.  This is run when users
 *                open the Chrome Developer Tools (JavaScript console) to show
 *                the custom Secure Shell panel.
 *
 *                You most likely want devtools_panel.js instead.
 */

// Only show the panel for Secure Shell windows.
chrome.devtools.inspectedWindow.eval(
  'window.location.host',
  function(result, isException) {
    switch (result) {
      case 'pnhechapfaindjhompbnflcldabbghjo':  // Secure Shell.
      case 'okddffdblfhhnmhodogpojmfkjmhinfp':  // Secure Shell (dev).
      case 'nkoccljplnhpfnfiajclkommnmllphnl':  // crosh.
        chrome.devtools.panels.create(
            chrome.runtime.getManifest().name,
            'images/stable/icon-128.png',
            'html/devtools_panel.html');
        break;
    }
  }
);
