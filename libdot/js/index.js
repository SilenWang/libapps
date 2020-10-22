// Copyright 2020 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview Main library entry point.
 */

// This comes first due as it might polyfill stuff.  We don't export any of its
// APIs directly, only import for possible side-effects.
import './lib_polyfill.js';
import '../third_party/intl-segmenter/intl-segmenter.js';

// TODO(vapier): Switch to 'export * as' once closure supports it.
import {registerInit, init, assert, notNull, notUndefined} from './lib.js';
import * as array from './lib_array.js';
import * as codec from './lib_codec.js';
import * as colors from './lib_colors.js';
import {CredentialCache} from './lib_credential_cache.js';
import {libEvent} from './lib_event.js';
import * as f from './lib_f.js';
import * as fs from './lib_fs.js';
import * as i18n from './lib_i18n.js';
import {MessageManager} from './lib_message_manager.js';
import {PreferenceManager} from './lib_preference_manager.js';
import * as resource from './lib_resource.js';
import {libStorage} from './lib_storage.js';
import {libStorageChrome} from './lib_storage_chrome.js';
import {libStorageLocal} from './lib_storage_local.js';
import {libStorageMemory} from './lib_storage_memory.js';
import {libStorageTerminalPrivate} from './lib_storage_terminal_private.js';
import {wc} from '../third_party/wcwidth/lib_wc.js';

import {releaseDate, revision, version} from '../dist/deps.js';

libStorage.Chrome = libStorageChrome;
libStorage.Local = libStorageLocal;
libStorage.Memory = libStorageMemory;
libStorage.TerminalPrivate = libStorageTerminalPrivate;

export {
  // From lib.js.
  registerInit, init, assert, notNull, notUndefined,

  array,
  codec,
  colors,
  CredentialCache,
  libEvent as Event,
  f,
  fs,
  i18n,
  MessageManager,
  PreferenceManager,
  resource,
  libStorage as Storage,
  wc,

  // From deps.js.
  releaseDate, revision, version,
};
