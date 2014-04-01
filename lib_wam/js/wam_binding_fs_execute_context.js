// Copyright (c) 2014 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

wam.binding.fs.ExecuteContext = function(fileSystem) {
  wam.binding.Ready.call(this);

  this.fileSystem = fileSystem;
  this.dependsOn(this.fileSystem);

  this.onExecute = new wam.Event(function() {
      this.didExecute = true;
    }.bind(this));
  this.onStdOut = new wam.Event();
  this.onStdErr = new wam.Event();
  this.onStdIn = new wam.Event();
  this.onTTYChange = new wam.Event();

  this.didExecute = false;

  this.env_ = {};
  this.tty_ = {isatty: false, rows: 0, columns: 0};
};

wam.binding.fs.ExecuteContext.prototype = Object.create(
    wam.binding.Ready.prototype);

wam.binding.fs.ExecuteContext.prototype.getTTY = function() {
  var rv = {};
  for (var key in this.tty_) {
    rv[key] = this.tty_[key];
  }

  return rv;
};

wam.binding.fs.ExecuteContext.prototype.setTTY = function(tty) {
  this.assertReadyState('WAIT', 'READY');

  this.tty_.isatty = !!tty.isatty;
  this.tty_.rows = tty.rows;
  this.tty_.columns = tty.columns;

  if (!tty.rows || !tty.columns) {
    this.tty_.rows = 0;
    this.tty_.columns = 0;
    this.tty_.isatty = false;
  } else {
    this.tty_.isatty = true;
  }

  if (tty.rows < 0 || tty.columns < 0)
    throw new Error('Invalid tty size.');

  this.onTTYChange(this.tty_);
};

wam.binding.fs.ExecuteContext.prototype.getEnvs = function() {
  var rv = {};
  for (var key in this.env_) {
    rv[key] = this.env_[key];
  }

  return rv;
};

wam.binding.fs.ExecuteContext.prototype.getEnv = function(name, defaultValue) {
  if (this.env_.hasOwnProperty(name))
    return this.env_[name];

  return defaultValue;
};

wam.binding.fs.ExecuteContext.prototype.setEnvs = function(env) {
  this.assertReadyState('WAIT');
  for (var key in env) {
    this.env_[key] = env[key];
  }
};

wam.binding.fs.ExecuteContext.prototype.setEnv = function(name, value) {
  this.assertReadyState('WAIT');
  this.env_[name] = value;
};

wam.binding.fs.ExecuteContext.prototype.execute = function(path, args) {
  this.assertReadyState('WAIT');

  if (this.didExecute)
    throw new Error('Already executed on this context');

  this.onExecute(path, args, this.env_);
};
