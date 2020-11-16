// Copyright 2020 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview Types used across modules in the codebase.  Types internal to
 *    a single module should stay in that module.
 * @externs
 */

const nassh = {};

/**
 * The external API.
 *
 * @see doc/api.md
 */
nassh.external = {};

/**
 * Container for holding mount information.
 *
 * @interface
 */
nassh.external.MountInfo = class {
  constructor() {
    /** @type {string} */
    this.basePath;
    /** @type {number} */
    this.readChunkSize;
    /** @type {number} */
    this.writeChunkSize;
    /** @type {number} */
    this.protocolClientVersion;
    /** @type {number} */
    this.protocolServerVersion;
    /** @type {!Array<!Array<string>>} */
    this.protocolServerExtensions;
    /** @type {number} */
    this.requestId;
    /** @type {string} */
    this.buffer;
    /** @type {!Array<string>} */
    this.pendingRequests;
    /** @type {!Array<string>} */
    this.openedFiles;
  }
};

/**
 * Settings for creating a new window ourselves.
 */
nassh.external.NewWindowSettings = class {
  constructor() {
    /** @type {string} */
    this.url;
    /** @type {(number|undefined)} */
    this.width;
    /** @type {(number|undefined)} */
    this.height;
  }
};

/**
 * The SSH agent.
 */
nassh.agent = {};

/**
 * An SSH identity (public key), containing the wire encoding of the public key
 * and a UTF-8 encoded human-readable comment.
 *
 * @see https://tools.ietf.org/id/draft-miller-ssh-agent-00.html#rfc.section.4.4
 */
nassh.agent.Identity = class {
  constructor() {
    /** @type {!Uint8Array} */
    this.keyBlob;
    /** @type {!Uint8Array} */
    this.comment;
  }
};

/**
 * The SFTP layers.
 */
nassh.sftp = {};

/**
 * SFTP file attributes.
 *
 * @typedef {{
 *     flags: number,
 *     size: (number|undefined),
 *     uid: (number|undefined),
 *     gid: (number|undefined),
 *     permissions: (number|undefined),
 *     isCharacterDevice: (boolean|undefined),
 *     isDirectory: (boolean|undefined),
 *     isBlockDevice: (boolean|undefined),
 *     isRegularFile: (boolean|undefined),
 *     isFifo: (boolean|undefined),
 *     isLink: (boolean|undefined),
 *     isSocket: (boolean|undefined),
 *     lastAccessed: (number|undefined),
 *     lastModified: (number|undefined),
 *     extendedCount: (number|undefined),
 *     extensions: (!Array<{type: string, data: string}>|undefined),
 * }}
 */
nassh.sftp.FileAttrs;

/**
 * @typedef {{
 *     filename: string,
 *     longFilename: string,
 * }}
 */
nassh.sftp.File;

/** @typedef {string} */
nassh.sftp.FileHandle;

/**
 * The stream APIs.
 *
 * @constructor
 */
nassh.Stream = class {
  /**
   * @param {number} fd
   * @param {string=} path
   */
  constructor(fd, path) {
    /** @const {number} */
    this.fd;
    /** @const {string|undefined} */
    this.path;
    /** @type {function(!Array<*>)|undefined} */
    this.onDataAvailable;
    /** @type {function()|undefined} */
    this.onClose;
  }

  /**
   * @param {!Object} settings
   * @param {function(boolean, ?string=)} onOpen
   */
  asyncOpen(settings, onOpen) {}

  /**
   * @param {number} size
   * @param {function(!ArrayBuffer)} onRead
   */
  asyncRead(size, onRead) {}

  /**
   * @param {!ArrayBuffer} data
   * @param {function(number)} onSuccess
   */
  asyncWrite(data, onSuccess) {}

  close() {}
};

/**
 * The stream APIs.
 *
 * @constructor
 */
nassh.StreamSet = class {
  constructor() {}

  /**
   * @param {function(new:nassh.Stream, number, ?)} streamClass
   * @param {number} fd
   * @param {!Object} arg
   * @param {function(boolean, ?string=)} onOpen
   * @return {!nassh.Stream}
   */
  openStream(streamClass, fd, arg, onOpen) {}
};
