// Copyright 2020 The ChromiumOS Authors
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview Main library entry point.
 */

// TODO(vapier): Switch to 'export * as' once closure supports it.
import {
  copySelectionToClipboard, initPromise, messageManager, msg, notify, openUrl, os,
  RowCol, sanitizeHtml, Size, windowType,
} from './js/hterm.js';
import {AccessibilityReader} from './js/hterm_accessibility_reader.js';
import {CharacterMaps} from './js/hterm_vt_character_map.js';
import {ContextMenu} from './js/hterm_contextmenu.js';
import {Frame} from './js/hterm_frame.js';
import {Keyboard} from './js/hterm_keyboard.js';
import {NotificationCenter} from './js/hterm_notifications.js';
import {Options} from './js/hterm_options.js';
import {PreferenceManager} from './js/hterm_preference_manager.js';
import {PubSub} from './js/hterm_pubsub.js';
import {Screen} from './js/hterm_screen.js';
import {ScrollPort} from './js/hterm_scrollport.js';
import {Terminal} from './js/hterm_terminal.js';
import {IO} from './js/hterm_terminal_io.js';
import {TextAttributes} from './js/hterm_text_attributes.js';
import {VT} from './js/hterm_vt.js';

import {releaseDate, resources, revision, version} from './dist/hterm_deps.js';

Terminal.IO = IO;
VT.CharacterMaps = CharacterMaps;

export {
  // From hterm.js.
  copySelectionToClipboard, initPromise, messageManager, msg, notify, openUrl, os,
  RowCol, sanitizeHtml, Size, windowType,

  AccessibilityReader,
  ContextMenu,
  Frame,
  Keyboard,
  NotificationCenter,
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
