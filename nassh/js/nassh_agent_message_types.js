// Copyright 2017 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

/**
 * @fileoverview Code for dealing with the specific message types used in
 * the SSH agent protocol.
 */

nassh.agent.messages = {};

/**
 * An unsigned integer represented by 8 bits.
 * @typedef {number} uint8
 */

/**
 * An unsigned integer represented by 16 bits.
 * @typedef {number} uint16
 */

/**
 * An unsigned integer represented by 32 bits.
 * @typedef {number} uint32
 */

/**
 * Types of requests/responses exchanged between client application and SSH
 * agent.
 * @see https://tools.ietf.org/id/draft-miller-ssh-agent-00.html#rfc.section.5.1
 *
 * @readonly
 * @enum {!uint8}
 */
nassh.agent.messages.Numbers = {
  AGENT_FAILURE: 5,
  AGENT_SUCCESS: 6,
  AGENTC_REQUEST_IDENTITIES: 11,
  AGENT_IDENTITIES_ANSWER: 12,
  AGENTC_SIGN_REQUEST: 13,
  AGENT_SIGN_RESPONSE: 14,
};

/**
 * Generic agent responses.
 * @see https://tools.ietf.org/id/draft-miller-ssh-agent-00.html#rfc.section.4.1
 *
 * @readonly
 * @const {!nassh.agent.Message}
 */
nassh.agent.messages.SUCCESS = new nassh.agent.Message(
    nassh.agent.messages.Numbers.AGENT_SUCCESS);
nassh.agent.messages.FAILURE = new nassh.agent.Message(
    nassh.agent.messages.Numbers.AGENT_FAILURE);

/**
 * Convert an array of four bytes into a uint32 (big endian).
 *
 * @param {!Array.<!number>} array
 * @returns {!uint32}
 */
nassh.agent.messages.arrayToUint32 = function(array) {
  return (array[0] << 24) |
      (array[1] << 16) |
      (array[2] << 8) |
      (array[3] << 0);
};

/**
 * Convert a uint32 into an array of four bytes (big endian).
 *
 * @param {!uint32} uint32
 * @returns {!Uint8Array}
 */
nassh.agent.messages.uint32ToArray = function(uint32) {
  return new Uint8Array([
    (uint32 >> 24) & 0xFF,
    (uint32 >> 16) & 0xFF,
    (uint32 >> 8) & 0xFF,
    (uint32 >> 0) & 0xFF,
  ]);
};

/**
 * Concatenate an arbitrary number of Uint8Arrays into a new Uint8Array.
 *
 * @param {...!Uint8Array}
 * @returns {!Uint8Array}
 */
nassh.agent.messages.concatUint8Arrays = function() {
  let resultLength = 0;
  for (const arg of arguments) {
    resultLength += arg.length;
  }
  const result = new Uint8Array(resultLength);
  let pos = 0;
  for (const array of arguments) {
    result.set(array, pos);
    pos += array.length;
  }
  return result;
};

/**
 * Compare two Uint8Arrays entrywise.
 *
 * @param {!Uint8Array} a
 * @param {!Uint8Array} b
 * @returns {!boolean} true if both Uint8Array agree as arrays; false otherwise.
 */
nassh.agent.messages.compareUint8Arrays = function(a, b) {
  if (a.length !== b.length)
    return false;

  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i])
      return false;
  }
  return true;
};

/**
 * Map message types to reader function.
 *
 * @type {Object.<!nassh.agent.messages.Numbers, function(!nassh.agent.Message):
 *     void>}
 * @private
 */
nassh.agent.messages.messageReaders_ = {};

/**
 * Read the contents of a message into fields according to the format specified
 * by its type.
 *
 * @param {nassh.agent.Message} message
 */
nassh.agent.messages.readMessage = function(message) {
  if (nassh.agent.messages.messageReaders_.hasOwnProperty(message.type))
    nassh.agent.messages.messageReaders_[message.type](message);
  else {
    console.error(
        `messages.readMessage: message number ${message.type} not supported`);
    message.valid = false;
  }
};

/**
 * Read an AGENTC_REQUEST_IDENTITIES request.
 * @see https://tools.ietf.org/id/draft-miller-ssh-agent-00.html#rfc.section.4.4
 *
 * @param {!nassh.agent.Message} message - A message of type
 *     AGENTC_REQUEST_IDENTITIES.
 */
nassh.agent.messages.messageReaders_[nassh.agent.messages.Numbers.AGENTC_REQUEST_IDENTITIES] = function(message) {
  try {
    if (!message.eom())
      throw new Error(
          'AGENTC_REQUEST_IDENTITIES: message body longer than expected');
    message.valid = true;
  } catch (e) {
    console.error(e);
    message.valid = false;
  }
};

/**
 * Read an AGENTC_SIGN_REQUEST request.
 * @see https://tools.ietf.org/id/draft-miller-ssh-agent-00.html#rfc.section.4.5
 *
 * @param {!nassh.agent.Message} message - A message of type
 *     AGENTC_SIGN_REQUEST.
 */
nassh.agent.messages.messageReaders_[nassh.agent.messages.Numbers.AGENTC_SIGN_REQUEST] = function(message) {
  try {
    message.fields = {};
    message.fields.keyBlob = message.readString();
    message.fields.data = message.readString();
    message.fields.flags = message.readUint32();
    if (!message.eom())
      throw new Error(
          'AGENTC_SIGN_REQUEST: message body longer than expected');
    message.valid = true;
  } catch (e) {
    console.error(e);
    message.valid = false;
  }
};

/**
 * Map message types to writer function.
 *
 * @type {Object.<!nassh.agent.messages.Numbers, function(...[*]):
 *     !nassh.agent.Message>}
 * @private
 */
nassh.agent.messages.messageWriters_ = {};

/**
 * Write a message of a given type.
 *
 * @param {!nassh.agent.messages.Numbers} type
 * @param {...[*]} args - Any number of arguments dictated by the type.
 * @returns {!nassh.agent.Message} A message of the given type encoding the
 *     supplied arguments.
 */
nassh.agent.messages.writeMessage = function(type, ...args) {
  if (nassh.agent.messages.messageWriters_.hasOwnProperty(type))
    return nassh.agent.messages.messageWriters_[type](...args);
  else {
    console.error(
        `messages.writeMessage: message number ${type} not supported`);
    return nassh.agent.messages.FAILURE;
  }
};

/**
 * An SSH identity (public key), containing the wire encoding of the public key
 * and a UTF-8 encoded human-readable comment.
 * @see https://tools.ietf.org/id/draft-miller-ssh-agent-00.html#rfc.section.4.4
 *
 * @typedef {{keyBlob: !Uint8Array, comment: !Uint8Array}} Identity
 */

/**
 * Write an AGENT_IDENTITIES_ANSWER response.
 * @see https://tools.ietf.org/id/draft-miller-ssh-agent-00.html#rfc.section.4.4
 *
 * @param {!Array.<!Identity>} identities - An array of SSH identities.
 * @returns {!nassh.agent.Message}
 */
nassh.agent.messages.messageWriters_[nassh.agent.messages.Numbers.AGENT_IDENTITIES_ANSWER] = function(identities) {
  const message = new nassh.agent.Message(
      nassh.agent.messages.Numbers.AGENT_IDENTITIES_ANSWER);
  try {
    message.writeUint32(identities.length);
    for (const identity of identities) {
      message.writeString(identity.keyBlob);
      message.writeString(identity.comment);
    }
  } catch (e) {
    console.error(e);
    return nassh.agent.messages.FAILURE;
  }
  return message;
};

/**
 * Write an AGENT_SIGN_RESPONSE response.
 * @see https://tools.ietf.org/id/draft-miller-ssh-agent-00.html#rfc.section.4.5
 *
 * @param {!Uint8Array} signature - The computed signature.
 * @returns {!nassh.agent.Message}
 */
nassh.agent.messages.messageWriters_[nassh.agent.messages.Numbers.AGENT_SIGN_RESPONSE] = function(signature) {
  const message = new nassh.agent.Message(
      nassh.agent.messages.Numbers.AGENT_SIGN_RESPONSE);
  try {
    message.writeString(signature);
  } catch (e) {
    console.error(e);
    return nassh.agent.messages.FAILURE;
  }
  return message;
};
