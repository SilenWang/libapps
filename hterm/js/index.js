// Copyright 2020 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview Main library entry point.
 */

// TODO(vapier): Switch to 'export * as' once closure supports it.
import {copySelectionToClipboard, messageManager, msg, notify, openUrl, os,
        Size, RowCol, windowType} from './hterm.js';
// import {} from './hterm_.js';
import {AccessibilityReader} from './hterm_accessibility_reader.js';
import {CharacterMaps} from './hterm_vt_character_map.js';
import {ContextMenu} from './hterm_contextmenu.js';
import {Frame} from './hterm_frame.js';
import {Keyboard} from './hterm_keyboard.js';
import {Options} from './hterm_options.js';
import {PreferenceManager} from './hterm_preference_manager.js';
import {PubSub} from './hterm_pubsub.js';
import {Screen} from './hterm_screen.js';
import {ScrollPort} from './hterm_scrollport.js';
import {Terminal} from './hterm_terminal.js';
import {IO} from './hterm_terminal_io.js';
import {TextAttributes} from './hterm_text_attributes.js';
import {VT} from './hterm_vt.js';

import {releaseDate, resources, revision, version} from '../dist/deps.js';

Terminal.IO = IO;
VT.CharacterMaps = CharacterMaps;

export {
  // From hterm.js.
  copySelectionToClipboard, messageManager, msg, notify, openUrl, os, Size,
  RowCol, windowType,

  AccessibilityReader,
  ContextMenu,
  Frame,
  Keyboard,
  Options,
  PreferenceManager,
  PubSub,
  Screen,
  ScrollPort,
  Terminal,
  TextAttributes,
  VT,

  // From deps.js.
  releaseDate, resources, revision, version,
};
