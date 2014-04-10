// Copyright (c) 2013 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

lib.wam.errorManager = function() {
};

lib.wam.errorManager.errorDefs = {};

lib.wam.errorManager.defineError = function(errorName, argNames) {
  lib.wam.errorManager.errorDefs[errorName] = {
    'errorName': errorName, 'argNames': argNames
  };
};

lib.wam.errorManager.defineErrors = function(/* ... */) {
  for (var i = 0; i < arguments.length; i++) {
    lib.wam.errorManager.defineError(arguments[i][0], arguments[i][1]);
  }
};

lib.wam.errorManager.createMessageArg = function(name, argList) {
  var errorDef = this.errorDefs[name];
  if (!errorDef)
    throw new Error('Unknown error name: ' + name);

  if (argList.length != errorDef.argNames.length) {
    throw new Error('Argument list length mismatch, expected ' +
                    errorDef.argNames.length + ', got ' + argList.length);
  }

  var messageArg = {
    'errorName': errorDef.errorName,
    'errorArg': {}
  };

  for (var i = 0; i < argList.length; i++) {
    messageArg['errorArg'][errorDef.argNames[i]] = argList[i];
  }

  return messageArg;
};

lib.wam.errorManager.defineErrors(
    ['wam.Error.ChannelDisconnect', ['name']],
    ['wam.Error.CloseTimeout', []],
    ['wam.Error.HandshakeDeclined', ['reason']],
    ['wam.Error.InvalidChannelProtocol', ['channelProtocol']],
    ['wam.Error.InvalidChannelVersion', ['channelVersion']],
    ['wam.Error.ReadyAbort', ['abortErrorArg']],
    ['wam.Error.MissingParameter', ['name']],
    ['wam.Error.ParentMessageClosed', []],
    ['wam.Error.UnknownMessage', ['name']],
    ['wam.Error.UnexpectedMessage', ['name']],
    ['wam.Error.UnknownPayload', []],
    ['wam.Error.UnknownSubject', ['subject']]);
