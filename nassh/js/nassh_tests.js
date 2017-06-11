// Copyright 2017 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

/**
 * @fileoverview nassh unit tests.  Specifically for core/high-level functions.
 */

nassh.Tests = new lib.TestManager.Suite('nassh.Tests');

/**
 * Test that basic message lookup works.
 */
nassh.Tests.addTest('nassh.msg', function(result, cx) {
  // Simple pass through.
  result.assertEQ('foo', nassh.msg('foo'));

  result.pass();
});

nassh.Tests.addTest('nassh.agent.Message.rawMessage', function(result, cx) {
  const msg = new nassh.agent.Message(1, new Uint8Array([2, 3, 4]));
  const rawMsg = msg.rawMessage();
  result.assertEQ(Array.from(rawMsg), [0, 0, 0, 4, 1, 2, 3, 4]);

  result.pass();
});

nassh.Tests.addTest('nassh.agent.Message.eom', function(result, cx) {
  const msg = new nassh.agent.Message(1);
  result.assert(msg.eom(), 'empty message');
  msg.writeUint32(2);
  result.assert(!msg.eom(), 'non-empty message');
  msg.readUint32();
  result.assert(msg.eom(), 'end of non-empty message');

  result.pass();
});

nassh.Tests.addTest('nassh.agent.Message.readUint32', function(result, cx) {
  const msg = new nassh.agent.Message(
      1, new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8, 9, 0, 1]));
  result.assertEQ(msg.readUint32(), 0x01020304, 'big endian');
  result.assertEQ(msg.readUint32(), 0x05060708, 'correct offset');

  let exceptionThrown = false;
  try {
    msg.readUint32();
  } catch (_) {
    exceptionThrown = true;
  }
  result.assert(exceptionThrown, 'throw (end reached)');

  result.pass();
});

nassh.Tests.addTest('nassh.agent.Message.writeUint32', function(result, cx) {
  const msg = new nassh.agent.Message(1);

  let exceptionThrown = false;
  try {
    msg.writeUint32(0.5);
  } catch (_) {
    exceptionThrown = true;
  }
  result.assert(exceptionThrown, 'throw (unsafe integer)');

  msg.writeUint32(0x01020304);
  msg.writeUint32(0x05060708);
  result.assertEQ(Array.from(msg.data_), [1, 2, 3, 4, 5, 6, 7, 8]);

  result.pass();
});

nassh.Tests.addTest('nassh.agent.Message.readString', function(result, cx) {
  const msg = new nassh.agent.Message(
      1,
      new Uint8Array(
          [0, 0, 0, 3, 1, 2, 3, 0, 0, 0, 4, 4, 5, 6, 7, 0, 0, 0, 2, 8]));
  result.assertEQ(Array.from(msg.readString()), [1, 2, 3], 'valid length');
  result.assertEQ(Array.from(msg.readString()), [4, 5, 6, 7], 'correct offset');

  let exceptionThrown = false;
  try {
    msg.readString();
  } catch (_) {
    exceptionThrown = true;
  }
  result.assert(exceptionThrown, 'throw (end reached)');

  result.pass();
});

nassh.Tests.addTest('nassh.agent.Message.writeString', function(result, cx) {
  const msg = new nassh.agent.Message(1);

  let exceptionThrown = false;
  try {
    msg.writeString([1, 2, 3, 4]);
  } catch (_) {
    exceptionThrown = true;
  }
  result.assert(exceptionThrown, 'throw (not Uint8Array)');

  msg.writeString(new Uint8Array([1, 2, 3]));
  msg.writeString(new Uint8Array([4, 5, 6, 7]));
  result.assertEQ(
      Array.from(msg.data_), [0, 0, 0, 3, 1, 2, 3, 0, 0, 0, 4, 4, 5, 6, 7]);

  result.pass();
});

nassh.Tests.addTest('nassh.agent.Message.fromRawMessage', function(result, cx) {
  result.assertEQ(
      nassh.agent.Message.fromRawMessage(new Uint8Array([1, 2, 3, 4])), null,
      'raw message too short');
  result.assertEQ(
      nassh.agent.Message.fromRawMessage(new Uint8Array([0, 0, 0, 4, 1, 2, 3])),
      null, 'length field invalid (too small)');
  result.assertEQ(
      nassh.agent.Message.fromRawMessage(
          new Uint8Array([0, 0, 0, 4, 1, 2, 3, 4, 5])),
      null, 'length field invalid (too large)');

  // SSH_AGENTC_REQUEST_IDENTITIES
  result.assertEQ(
      nassh.agent.Message.fromRawMessage(
          new Uint8Array([0, 0, 0, 5, 11, 1, 2, 3, 4])),
      null, 'invalid message (SSH_AGENTC_REQUEST_IDENTITIES)');
  const requestIdentitiesMsg =
      nassh.agent.Message.fromRawMessage(new Uint8Array([0, 0, 0, 1, 11]));
  result.assert(
      requestIdentitiesMsg.eom(), 'eom (SSH_AGENTC_REQUEST_IDENTITIES)');
  result.assertEQ(
      requestIdentitiesMsg.type, 11,
      'valid type (SSH_AGENTC_REQUEST_IDENTITIES)');
  result.assertEQ(
      Object.keys(requestIdentitiesMsg.fields).length, 0,
      'no fields (SSH_AGENTC_REQUEST_IDENTITIES)');

  // SSH_AGENTC_SIGN_REQUEST
  result.assertEQ(
      nassh.agent.Message.fromRawMessage(new Uint8Array([
        0, 0, 0, 18, 13, 0, 0, 0, 2, 1, 2, 6, 7, 8, 9, 0, 0, 0, 3, 3, 4, 5
      ])),
      null, 'invalid message (SSH_AGENTC_REQUEST_IDENTITIES)');
  const signRequestMsg = nassh.agent.Message.fromRawMessage(new Uint8Array(
      [0, 0, 0, 18, 13, 0, 0, 0, 2, 1, 2, 0, 0, 0, 3, 3, 4, 5, 6, 7, 8, 9]));
  result.assert(signRequestMsg.eom(), 'eom (SSH_AGENTC_SIGN_REQUEST)');
  result.assertEQ(
      signRequestMsg.type, 13, 'valid type (SSH_AGENTC_SIGN_REQUEST)');
  result.assertEQ(
      Object.keys(signRequestMsg.fields).length, 3,
      'three fields (SSH_AGENTC_SIGN_REQUEST)');
  result.assertEQ(
      Array.from(signRequestMsg.fields.keyBlob), [1, 2],
      'key blob (SSH_AGENTC_SIGN_REQUEST)');
  result.assertEQ(
      Array.from(signRequestMsg.fields.data), [3, 4, 5],
      'data (SSH_AGENTC_SIGN_REQUEST)');
  result.assertEQ(
      signRequestMsg.fields.flags, 0x06070809,
      'flags (SSH_AGENTC_SIGN_REQUEST)');

  result.pass();
});

nassh.Tests.addTest('nassh.agent.messages.write', function(result, cx) {
  result.assertEQ(
      nassh.agent.messages.write(1).type,
      nassh.agent.messages.Numbers.AGENT_FAILURE, 'invalid type');

  // SSH_AGENT_IDENTITIES_ANSWER
  const identitiesAnswerMsg = nassh.agent.messages.write(
      nassh.agent.messages.Numbers.AGENT_IDENTITIES_ANSWER, [
        {keyBlob: new Uint8Array([1, 2]), comment: new Uint8Array([3, 4, 5])},
        {keyBlob: new Uint8Array([6, 7, 8, 9]), comment: new Uint8Array()}
      ]);
  result.assertEQ(
      identitiesAnswerMsg.type,
      nassh.agent.messages.Numbers.AGENT_IDENTITIES_ANSWER,
      'type (SSH_AGENT_IDENTITIES_ANSWER)');
  result.assertEQ(
      Array.from(identitiesAnswerMsg.data_),
      [
        0, 0, 0, 2, 0, 0, 0, 2, 1, 2, 0, 0, 0, 3, 3,
        4, 5, 0, 0, 0, 4, 6, 7, 8, 9, 0, 0, 0, 0
      ],
      'data (SSH_AGENT_IDENTITIES_ANSWER)');

  // SSH_AGENT_SIGN_RESPONSE
  const signResponseMsg = nassh.agent.messages.write(
      nassh.agent.messages.Numbers.AGENT_SIGN_RESPONSE,
      new Uint8Array([1, 2, 3, 4]));
  result.assertEQ(
      signResponseMsg.type, nassh.agent.messages.Numbers.AGENT_SIGN_RESPONSE,
      'type (SSH_AGENT_SIGN_RESPONSE)');
  result.assertEQ(
      Array.from(signResponseMsg.data_), [0, 0, 0, 4, 1, 2, 3, 4],
      'data (SSH_AGENT_SIGN_RESPONSE)');

  result.pass();
});
