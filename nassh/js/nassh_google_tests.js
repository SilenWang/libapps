// Copyright 2020 The ChromiumOS Authors
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview Test suite for functions in nassh_google.js.
 */

import { fetchSshPolicy } from "./nassh_google.js";

describe('nassh_google.js', () => {
  describe('fetchSshPolicy', () => {
    let mockResponseData;
    const mockSendMessage = (message, callback) => {
      const response = mockResponseData;
      
      if (callback) {
        setTimeout(() => callback(response), 0);
      } else {
        return Promise.resolve(response);
      }
    };

    globalThis.chrome = {
      runtime: {
        sendMessage: mockSendMessage,
      },
    };

    it('returns data in the correct shape', async () => {
      mockResponseData = {
        'sshKnownHosts': 'sshKnownHosts',
        'sshConfig': 'sshConfig',
      };

      const response = await fetchSshPolicy();
      assert.equal(response, {
        sshKnownHosts: 'sshKnownHosts',
        sshConfig: 'sshConfig',
      });
    });
  });
});
