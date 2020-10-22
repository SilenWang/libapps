// Copyright 2020 The ChromiumOS Authors
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview Main library entry point.
 */

// This comes first due as it might polyfill stuff.  We don't export any of its
// APIs directly, only import for possible side-effects.
import './js/lib_polyfill.js';

// TODO(vapier): Switch to 'export * as' once closure supports it.
import {assert, notNull, notUndefined} from './js/lib.js';
import * as codec from './js/lib_codec.js';
import * as colors from './js/lib_colors.js';
import {libEvent} from './js/lib_event.js';
import * as f from './js/lib_f.js';
import * as i18n from './js/lib_i18n.js';
import {MessageManager} from './js/lib_message_manager.js';
import {PreferenceManager} from './js/lib_preference_manager.js';
import * as resource from './js/lib_resource.js';
import {libStorage} from './js/lib_storage.js';
import {libStorageChrome} from './js/lib_storage_chrome.js';
import {libStorageLocal} from './js/lib_storage_local.js';
import {libStorageMemory} from './js/lib_storage_memory.js';
import {libStorageTerminalPrivate} from './js/lib_storage_terminal_private.js';

import {releaseDate, revision, version} from './dist/libdot_deps.js';

libStorage.Chrome = libStorageChrome;
libStorage.Local = libStorageLocal;
libStorage.Memory = libStorageMemory;
libStorage.TerminalPrivate = libStorageTerminalPrivate;

export {
  // From lib.js.
  assert, notNull, notUndefined,

  codec,
  colors,
  libEvent as Event,
  f,
  i18n,
  MessageManager,
  PreferenceManager,
  resource,
  libStorage as Storage,

  // From deps.js.
  releaseDate, revision, version,
};
