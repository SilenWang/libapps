// Copyright 2018 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

/**
 * @fileoverview Test suite for the PIN cache of the GSC agent backend.
 */

nassh.agent.backends.GSC.Cache.Tests = new lib.TestManager.Suite(
    'nassh.agent.backends.GSC.Cache');

nassh.agent.backends.GSC.Cache.Tests.addTest('enabled', function(result, cx) {
  const cache = new nassh.agent.backends.GSC.Cache();
  result.assert(cache.isEnabled() === null);
  cache.setEnabled(true);
  result.assert(cache.isEnabled() === true);
  cache.setEnabled(false);
  result.assert(cache.isEnabled() === true);
  cache.setEnabled(null);
  result.assert(cache.isEnabled() === true);

  result.pass();
});

nassh.agent.backends.GSC.Cache.Tests.addTest('disabled', function(result, cx) {
  const cache = new nassh.agent.backends.GSC.Cache();
  result.assert(cache.isEnabled() === null);
  cache.setEnabled(false);
  result.assert(cache.isEnabled() === false);
  cache.setEnabled(true);
  result.assert(cache.isEnabled() === false);
  cache.setEnabled(null);
  result.assert(cache.isEnabled() === false);

  result.pass();
});

nassh.agent.backends.GSC.Cache.Tests.addTest('workflow', async function(
    result, cx) {
  result.requestTime(1000);

  const cache = new nassh.agent.backends.GSC.Cache();
  const keyId1 = new TextEncoder('utf-8').encode('AABBCCDDEEFF');
  const keyId2 = new TextEncoder('utf-8').encode('FFEEDDCCBBAA');
  await cache.store('reader_1', keyId1, new Uint8Array([1, 2, 4, 8]));
  result.assertEQ(await cache.retrieve('foobar_1', keyId1), null);
  result.assertEQ(await cache.retrieve('reader_1', keyId2), null);
  result.assertEQ(Array.from(await cache.retrieve('reader_1', keyId1)),
      [1, 2, 4, 8]);
  result.assertEQ(await cache.retrieve('reader_1', keyId1), null);
  await cache.store('reader_2', keyId1, new Uint8Array([1, 3, 9, 27]));
  await cache.store('reader_1', keyId2, new Uint8Array([1, 5, 25]));
  await cache.store('reader_1', keyId2, new Uint8Array([1, 7]));
  result.assertEQ(Array.from(await cache.retrieve('reader_1', keyId2)), [1, 7]);
  result.assertEQ(await cache.retrieve('reader_1', keyId2), null);
  await cache.store('reader_1', keyId2, new Uint8Array([1, 5, 25]));
  result.assertEQ(Array.from(await cache.retrieve('reader_1', keyId2)),
      [1, 5, 25]);

  result.pass();
});
