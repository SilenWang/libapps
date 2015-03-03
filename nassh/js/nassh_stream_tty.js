// Copyright 2015 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.


// TODO(binji): document
nassh.InputBuffer = function(onDataAvailable) {
  this.data_ = '';
  this.onDataAvailable = new lib.Event();
  this.wasAvailable = false;
};

nassh.InputBuffer.prototype.write = function(data) {
  this.data_ += data;

  if (this.data_ && !this.wasAvailable) {
    this.wasAvailable = true;
    this.onDataAvailable(true);
  }
};

nassh.InputBuffer.prototype.read = function(size) {
  var avail = this.data_.length;
  var rv;

  if (size > avail) {
    size = avail;
  }

  var rv = this.data_.slice(0, size);
  this.data_ = this.data_.slice(size);

  if (!this.data_ && this.wasAvailable) {
    this.wasAvailable = false;
    this.onDataAvailable(false);
  }

  return rv;
}

/**
 * The /dev/tty stream.
 *
 * TODO(binji): document
 */
nassh.Stream.Tty = function(fd, info) {
  nassh.Stream.apply(this, [fd]);
};

nassh.Stream.Tty.prototype = {
  __proto__: nassh.Stream.prototype
};

nassh.Stream.Tty.prototype.asyncOpen_ = function(info, onOpen) {
  this.allowRead_ = info.allowRead;
  this.allowWrite_ = info.allowWrite;
  this.inputBuffer_ = info.inputBuffer;
  this.io_ = info.io;
  this.acknowledgeCount_ = 0;
  this.activeListeners_ = [];

  setTimeout(function() { onOpen(true) }, 0);
};

nassh.Stream.Tty.prototype.asyncRead = function(size, onRead) {
  var self = this;

  if (!self.open)
    throw nassh.Stream.ERR_STREAM_CLOSED;

  if (!self.allowRead_)
    throw nassh.Stream.ERR_STREAM_CANT_READ;

  var data = self.inputBuffer_.read(size);
  if (!data) {
    // The file is open, but we didn't get any data. We can't return 0 because
    // that signifies EOF. So we need to wait until some data is available.
    var onDataAvailable = function(isAvailable) {
      if (!isAvailable) {
        return;
      }

      var data = self.inputBuffer_.read(size);
      if (!data) {
        // Still no data, someone else got it first. Keep waiting.
        return;
      }

      self.inputBuffer_.onDataAvailable.removeListener(onDataAvailable);
      self.activeListeners_.splice(
          self.activeListeners_.indexOf(onDataAvailable), 1);

      // Got some data, return it.
      var b64bytes = btoa(data);
      setTimeout(function() { onRead(b64bytes); }, 0);
    };

    self.activeListeners_.push(onDataAvailable);
    self.inputBuffer_.onDataAvailable.addListener(onDataAvailable);
  } else {
    var b64bytes = btoa(data);

    setTimeout(function() { onRead(b64bytes); }, 0);
  }
};

nassh.Stream.Tty.prototype.asyncWrite = function(data, onSuccess) {
  var self = this;

  if (!self.open)
    throw nassh.Stream.ERR_STREAM_CLOSED;

  if (!self.allowWrite_)
    throw nassh.Stream.ERR_STREAM_CANT_WRITE;

  var string = atob(data);
  self.acknowledgeCount_ += string.length;

  self.io_.writeUTF8(string);

  setTimeout(function() { onSuccess(self.acknowledgeCount_); }, 0);
};

nassh.Stream.Tty.prototype.onClose = function(reason) {
  for (var i = 0; i < this.activeListeners_; i++) {
    this.inputBuffer_.onDataAvailable.removeListener(this.activeListeners_[i]);
  }
  this.activeListeners_= [];
};
