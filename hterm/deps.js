// Copyright 2020 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview Shim to export package/build information.
 */

// Paths are relative to this file.
import pkg from './package.json';
export const version = pkg.version;
export const revision = pkg.gitCommitHash;
export const releaseDate = pkg.gitDate;

import auBell from './audio/bell.ogg';

import htmlFindBar from './html/find_bar.html';
import htmlFindScreen from './html/find_screen.html';

import icon96 from './images/icon-96.png';
import imgClose from './images/close.svg';
import imgCopy from './images/copy.svg';
import imgKeyboardArrowDown from './images/keyboard_arrow_down.svg';
import imgKeyboardArrowUp from './images/keyboard_arrow_up.svg';

export const resources = {
  audio: {
    bell: auBell,
  },
  html: {
    find_bar: htmlFindBar,
    find_screen: htmlFindScreen,
  },
  image: {
    close: imgClose,
    copy: imgCopy,
    keyboard_arrow_down: imgKeyboardArrowDown,
    keyboard_arrow_up: imgKeyboardArrowUp,
    icon: {
      '96': icon96,
    },
  },
};
