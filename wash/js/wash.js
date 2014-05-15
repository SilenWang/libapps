// Copyright (c) 2012 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

var wash = {};

wash.arrayBufferToUTF8 = function(buffer) {
  var view = new DataView(buffer);
  var ary = [];
  ary.length = buffer.byteLength;
  for (var i = 0; i < buffer.byteLength; i++) {
      ary[i] = String.fromCharCode(view.getUint8(i));
  }

  return ary.join('');
};
