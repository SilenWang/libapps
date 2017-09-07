// Copyright 2017 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

/**
 * @fileoverview Logging functions test suite.
 */

describe('lib_log_tests.js', () => {

/**
 * Make sure our stringify never crashes.
 */
it('stringify', () => {
  // Handle basic objects.
  assert.isUndefined(lib.log.stringify());
  assert.equal('null', lib.log.stringify(null));
  assert.equal('{}', lib.log.stringify({}));

  // Handle circular refs.
  const d = {};
  d[0] = d;
  assert.isAbove(lib.log.stringify(d).length, 5);
});

/**
 * Verify circular buffer works.
 */
it('circularBuffer', () => {
  const buf = new lib.log.circularBuffer(3);

  // Check initial stats.
  assert.equal(buf.size, 3);
  assert.deepStrictEqual([], buf.dump());
  assert.deepStrictEqual([], buf.dump(1));

  // Add some entries.
  buf.push(1);
  buf.push(2);
  assert.deepStrictEqual([1, 2], buf.dump());
  assert.deepStrictEqual([1], buf.dump(1));

  // Overflow the buffer.
  buf.push(3);
  buf.push(4);
  assert.deepStrictEqual([2, 3, 4], buf.dump());
  assert.deepStrictEqual([2, 3], buf.dump(2));

  // Overflow the buffer some more.
  buf.push(5);
  buf.push(6);
  buf.push(7);
  assert.deepStrictEqual([5, 6, 7], buf.dump());
  assert.deepStrictEqual([5, 6, 7], buf.dump(40));

  // Clear it out.
  buf.clear();
  assert.deepStrictEqual([], buf.dump());
});

/**
 * Basic logging logic.
 */
it('logger', () => {
  const logger = new lib.log.logger();
  logger.setLevel(lib.log.levels.ALL);

  // Initial empty state.
  assert.deepStrictEqual([], logger.dump());
  assert.equal('[log is empty]', logger.toString());

  // Add an entry via log helper.
  logger.log('hi');
  assert.equal(1, logger.dump().length);

  // Clear out the log.
  logger.clear();
  assert.deepStrictEqual([], logger.dump());
});

/**
 * Check object attaching & child logger behavior.
 */
it('logger-attach', () => {
  const logger = new lib.log.logger();
  const obj = {};

  logger.attach(obj, 'obj');
  obj.logger.setLevel(lib.log.levels.ALL);
  obj.log('foo');
  assert.equal(1, logger.dump().length);
});

/**
 * Check runtime control of log levels.
 */
it('logger-levels', () => {
  const logger = new lib.log.logger();

  // By default these should not log anything.
  logger.log('hi');
  logger.info('hi');
  logger.debug('hi');
  assert.deepStrictEqual([], logger.dump());

  // But these should.
  logger.warn('hi');
  logger.error('hi');
  assert.equal(2, logger.dump().length);
  logger.clear();

  // Increase level a bit.
  logger.setLevel(lib.log.levels.INFO);
  logger.log('hi');
  logger.info('hi');
  logger.warn('hi');
  logger.error('hi');
  assert.equal(4, logger.dump().length);
  logger.clear();

  logger.debug('hi');
  assert.deepStrictEqual([], logger.dump());

  // Decrease level a bit.
  logger.setLevel(lib.log.levels.ERROR);
  logger.error('hi');
  assert.equal(1, logger.dump().length);
  logger.clear();

  logger.debug('hi');
  logger.log('hi');
  logger.info('hi');
  logger.warn('hi');
  assert.deepStrictEqual([], logger.dump());

  // Disable all messages.
  logger.setLevel(lib.log.levels.NONE);
  logger.debug('hi');
  logger.log('hi');
  logger.info('hi');
  logger.warn('hi');
  logger.error('hi');
  assert.deepStrictEqual([], logger.dump());

  // Enable all messages.
  logger.setLevel(lib.log.levels.ALL);
  logger.debug('hi');
  logger.log('hi');
  logger.info('hi');
  logger.warn('hi');
  logger.error('hi');
  assert.equal(5, logger.dump().length);
});

/**
 * Check runtime disabling.
 */
it('logger-disable', () => {
  const logger = new lib.log.logger();

  // Make sure it works.
  logger.error('hi');
  assert.equal(1, logger.dump().length);

  // Turn it off a bit.
  logger.enabled = false;
  logger.warn('hi');
  logger.error('hi');
  assert.equal(1, logger.dump().length);

  // Then back on.
  logger.enabled = true;
  logger.warn('hi');
  logger.error('hi');
  assert.equal(3, logger.dump().length);
});

});
