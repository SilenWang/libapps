// Copyright 2017 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

/**
 * @fileoverview Logging framework.
 *
 * Goals:
 * - runtime enable/disable
 * - filter levels (throw away debug by default)
 * - child loggers
 * - log levels: debug/info/warn/error -- use same names as console.
 * - timestamps
 * - source funcs & files
 * - circular buffers
 *   - control the size
 * - JSON records
 * - JSON stringify objects
 *
 * this.log('foo'); == this.logger.info('foo');
 * this.logger.{debug,info,warn,error}('foo');
 * this.log('xxx', {});  # The args will run through JSON.string.
 */

lib.log = function(...args) {
  lib.logger.log(...args);
};

/**
 * Stringify an object (with a shallow fallback).
 *
 * We can't use any normal approach because the Web guys decided that is too
 * sane.  Thus we're forced to do this by hand.
 * https://developers.google.com/web/updates/2015/04/DOM-attributes-now-on-the-prototype-chain
 */
lib.log.stringify = function(obj) {
  try {
    // See if we have to prefilter for this object type.
    const classes = lib.log.stringify.getClassNames(obj);
    if (classes.length) {
      let matches = false;
      let o = {
        '!!! lib.log.stringify object': classes,
      };
      classes.forEach((cls) => {
        if (lib.log.stringify.attrs_.hasOwnProperty(cls)) {
          matches = true;
          o = Object.assign(o, lib.log.stringify.filter_(obj, lib.log.stringify.attrs_[cls]));
        }
      });
      if (matches) {
        obj = o;
      }
    }

    // Try the native implementation.  If it passes, we're done.
    return JSON.stringify(obj);
  } catch (e) {
    // We failed due to circular references or other weirdness.  Try to pull out
    // the top level members by hand and ignore any remaining failures.
    const o = {'!!! lib.log.stringify fallback': true};
    for (const [key, value] in Object.entries(obj)) {
      try {
        o[key] = JSON.stringify(value);
      } catch (e) {
        try {
          o[key] = value.toString();
        } catch (e) {
          o[key] = '!!! lib.log.stringify failed';
        }
      }
    }
    return JSON.stringify(o);
  }
};

lib.log.stringify.filter_ = function(obj, keys) {
  const o = {};
  keys.forEach((key) => o[key] = obj[key]);
  return o;
};

/**
 * Return the name of the object class that created this object.
 */
lib.log.stringify.getClassNames = function(obj) {
  // This is convoluted to deal with non-objects, incomplete objects, and
  // native objects.  All of which have their own problems.
  const rv = [];
  try {
    while (obj && rv.length < 10) {
      const parent = Object.getPrototypeOf(obj);
      rv.push(parent.constructor.name);
      obj = parent;
    }
  } catch (e) {}
  return rv;
};

/**
 * Objects we have to stringify by hand.
 */
lib.log.stringify.attrs_ = {
  'CompositionEvent': [
    'data', 'locale',
  ],
  'Event': [
    'bubbles', 'cancelable', 'composed', 'defaultPrevented', 'eventPhase',
    'timeStamp', 'type', 'isTrusted',
  ],
  'KeyboardEvent': [
    'altKey', 'charCode', 'code', 'ctrlKey', 'isComposing', 'key', 'keyCode',
    'keyIdentifier', 'keyLocation', 'locale', 'location', 'metaKey', 'repeat',
    'shiftKey', 'which',
  ],
  'MouseEvent': [
    'altKey', 'button', 'buttons', 'clientX', 'clientY', 'ctrlKey', 'metaKey',
    'movementX', 'movementY', 'screenX', 'screenY', 'shiftKey',
  ],
  'TextEvent': [
    'data',
  ],
  'UIEvent': [
    'detail',
  ],
};

/**
 * A simple circular buffer implementation.
 *
 * @param {number} size How many entries in the circular buffer.
 */
lib.log.circularBuffer = function(size) {
  this.size = size;
  this.clear();
};

/**
 * Clear out existing log entries.
 */
lib.log.circularBuffer.prototype.clear = function() {
  this.first_ = undefined;
  this.next_ = 0;
  this.entries_ = new Array(this.size);
};

/**
 * Push an element onto the end of the buffer.
 *
 * TODO: Support pushing more than one element at a time ?
 *
 * @param {Object} ele The element to add.
 */
lib.log.circularBuffer.prototype.push = function(ele) {
  const next = this.next_;
  this.entries_[next] = ele;
  this.next_ = (next + 1) % this.size;

  if (this.first_ == next)
    this.first_ = this.next_;
  else if (this.first_ === undefined)
    this.first_ = 0;
};

/**
 * Retrieve the oldest elements.
 *
 * TODO: Rewrite this to be a slice() like API.
 */
lib.log.circularBuffer.prototype.dump = function(count) {
  if (this.first_ === undefined)
    return [];

  if (count === undefined)
    count = this.size;

  if (this.first_ < this.next_) {
    count = lib.f.clamp(count, 0, this.next_ - this.first_);
    return this.entries_.slice(this.first_, this.first_ + count);
  } else {
    const rv = this.entries_.slice(this.first_, this.first_ + count);
    count -= rv.length;
    if (count == 0)
      return rv;
    else if (count > this.next_)
      count = this.next_;
    return rv.concat(this.entries_.slice(0, count));
  }
};

lib.log.Entry = function(attrs) {
  Object.assign(this, attrs);
};

lib.log.Entry.prototype.toString = function() {
  let ret = this.timestamp.toISOString() + ' ' + this.level + ' ';
  if (this.name)
    ret += this.name + ': ';
  if (this.func)
    ret += this.func + ': ';
  ret += this.message.replace(/[\n\r]/g, '\\n');
  if (this.object)
    ret += ': ' + this.object;
  return ret;
};

/**
 * The various log levels supported.
 */
lib.log.levels = {
  'ERROR': 0,
  'WARN': 1,
  'INFO': 2,
  'DEBUG': 3,
  // Helper constants for setLevel.
  'NONE': -1,
  'ALL': 4,
  '0': 'ERROR',
  '1': 'WARN',
  '2': 'INFO',
  '3': 'DEBUG',
};

/**
 * A logger object.
 *
 * TODO: Convert arguments to an options obj.
 */
lib.log.logger = function(name, options=undefined) {
  options = Object.assign({
    /*buffer: undefined,*/
    level: lib.log.levels.ALL, //WARN,
    size: 100,
  }, options);

  this.name = name;
  if (options.buffer === undefined) {
    this.buffer_ = new lib.log.circularBuffer(options.size);
  } else {
    this.buffer_ = options.buffer;
  }
  this.level_ = typeof options.level == 'number' ? [options.level]
                                                 : options.level;

  // All loggers are enabled by default.
  this.enabled = true;

  // Whether to include the calling function in every log call.
  // This adds a bit of overhead, so disabled by default.
  this.captureCaller = false;

  // For debugging: whether to dump every entry to window.console.
  this.logToConsole = true;
};

/**
 * Create a child logger.
 *
 * The hierarchical aspect is mostly for naming reasons, but unique log levels
 * can be set on this.  The overall buffer is shared with the parent.
 */
lib.log.logger.prototype.child = function(name, options=undefined) {
  options = Object.assign({
    buffer: this.buffer_,
    level: this.level_,
  }, options);

  let childName;
  if (this.name)
    childName = this.name + '.' + name;
  else
    childName = name;

  return new lib.log.logger(childName, options);
};

/**
 * Clear out existing log entries.
 */
lib.log.logger.prototype.clear = function() {
  this.buffer_.clear();
};

lib.log.logger.prototype.getLevel = function(level) {
  return this.level_[0];
};

lib.log.logger.prototype.setLevel = function(level, cascade=true) {
  if (cascade) {
    this.level_[0] = level;
  } else {
    this.level_ = [level];
  }
};

lib.log.logger.prototype.log_ = function(level, msg, obj) {
  if (level > this.getLevel() || !this.enabled)
    return;

  const entry = new lib.log.Entry({
    'name': this.name,
    // Grab the caller function.  We assume log_ was called indirectly by our
    // own log helpers defined below.
    'func': this.captureCaller ? lib.f.getStack(2, 1) : undefined,
    'timestamp': new Date(),
    'level': lib.log.levels[level],
    'message': '' + msg,
    'object': lib.log.stringify(obj),
  });
  this.buffer_.push(entry);

  if (this.logToConsole) {
    console[entry.level.toLowerCase()](entry.toString());
  }
};

lib.log.logger.prototype.error = function(...args) {
  this.log_(lib.log.levels.ERROR, ...args);
};
lib.log.logger.prototype.warn = function(...args) {
  this.log_(lib.log.levels.WARN, ...args);
};
lib.log.logger.prototype.log =
lib.log.logger.prototype.info = function(...args) {
  this.log_(lib.log.levels.INFO, ...args);
};
lib.log.logger.prototype.debug = function(...args) {
  this.log_(lib.log.levels.DEBUG, ...args);
};

/**
 * Return an array of valid log entries.
 */
lib.log.logger.prototype.dump = function(count) {
  return this.buffer_.dump(count);
};

lib.log.logger.prototype.toString = function() {
  const ary = this.dump();

  if (ary.length == 0)
    return '[log is empty]';

  let ret = '';
  ary.forEach((entry) => {
    ret += entry.toString() + '\n';
  });
  return ret;
};

/**
 * Attach this logger to an object.
 */
lib.log.logger.prototype.attach = function(obj, name) {
  obj.logger = this.child(name);
  obj.log = obj.logger.info.bind(obj.logger);
};

lib.logger = new lib.log.logger();
