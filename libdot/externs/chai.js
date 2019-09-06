// Copyright 2019 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview Externs definitions for chai.
 *
 * @externs
 */

const chai = {};

/** @const */
chai.assert = {};

/**
 * @param {*} actual
 * @param {*} expected
 * @param {string=} message
 */
chai.assert.deepEqual =
chai.assert.equal =
chai.assert.strictEqual =
function(actual, expected, message) {};

/** @param {string} message */
chai.assert.fail = function(message) {};

/**
 * @param {*} value
 * @param {string=} message
 */
chai.assert.isFalse =
chai.assert.isNull =
chai.assert.isTrue =
chai.assert.isUndefined =
function(value, message) {};
