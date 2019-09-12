// Copyright 2019 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

document.addEventListener('DOMContentLoaded', () => {
  lib.init(() => {
    // Useful for debugging
    window.category_selector = new TerminalSettingsCategorySelector(
        window.TerminalSettingsCategories,
        document.getElementById('terminal_settings_category_selector'),
        document.getElementById('terminal_settings_active_category'));
  });
});
