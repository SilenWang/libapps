// Copyright 2019 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview Externs definitions for lib.
 *
 * This file is required for terminal to compile with strict checking.
 * If lib is updated to pass at stricter levels, then this externs
 * file can be replaced with the actual implementation.
 *
 * @externs
 */

const lib = {};

lib.f = {};

/**
 * Verify |condition| is truthy and return |condition| if so, else throw Error.
 * @template T
 * @param {T} condition A condition to check for truthiness.
 * @return {T} A non-null |condition|.
 * @closurePrimitive {asserts.truthy}
 */
lib.assert = function(condition) {};

/**
 * @param {string=} defaultMessage
 * @return {string}
 */
lib.f.lastError = function(defaultMessage) {};

/**
 * @param {function()} onInit
 * @param {function(...*)=} opt_logFunction
 */
lib.init = function(onInit, opt_logFunction) {};

lib.Storage = {};

/** @constructor */
lib.Storage.Memory = function() {};
