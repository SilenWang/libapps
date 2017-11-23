// Copyright 2017 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

/**
 * @fileoverview Google relay tests.
 */

nassh.GoogleRelay.Tests = new lib.TestManager.Suite('nassh.GoogleRelay.Tests');

/**
 * Verify parsing of command lines.
 */
nassh.GoogleRelay.Tests.addTest('parseOptionString', function(result, cx) {
  let rv;

  // Check all the valid options.
  nassh.GoogleRelay.parseOptionString.validOptions_.forEach((opt) => {
    opt = `--${opt}`;
    rv = nassh.GoogleRelay.parseOptionString(opt);
    result.assertEQ('object', typeof rv);
    result.assertEQ(true, rv[opt]);
  });

  // Check the meaning of the options.
  rv = nassh.GoogleRelay.parseOptionString(
      // Check plain options.
      '--report-ack-latency ' +
      // Check options w/values.
      '--config=google ' +
      // Check off options.
      '--no-use-xhr '
  );
  result.assertEQ('object', typeof rv);
  result.assertEQ(true, rv['--report-ack-latency']);
  result.assertEQ('google', rv['--config']);
  result.assertEQ(false, rv['--use-xhr']);

  result.pass();
});

/**
 * Verify default non-Google config values.
 */
nassh.GoogleRelay.Tests.addTest('defaultRelay', function(result, cx) {
  const relay = new nassh.GoogleRelay(null, '--proxy-host=proxy.example.com',
                                    'example.com', null, null);

  result.assertEQ('proxy.example.com', relay.proxyHost);
  result.assertEQ(8022, relay.proxyPort);

  result.pass();
});

/**
 * Verify default Google config values.
 */
nassh.GoogleRelay.Tests.addTest('defaultGoogleRelay', function(result, cx) {
  const relay = new nassh.GoogleRelay(null, '--config=google', 'example.com',
                                    null, null);

  result.assertEQ(443, relay.proxyPort);
  result.assertEQ('ssh-relay.corp.google.com', relay.proxyHost);

  result.pass();
});

/**
 * Verify default c.googlers.com config.
 */
nassh.GoogleRelay.Tests.addTest('defaultGooglersProxy', function(result, cx) {
  const relay = new nassh.GoogleRelay(null, '--config=google',
                                    'eu-can-do-it.c.googlers.com',
                                    null, null);

  result.assertEQ(443, relay.proxyPort);
  result.assertEQ('sup-ssh-relay.corp.google.com', relay.proxyHost);

  result.pass();
});

/**
 * Verify that that user options take precedence.
 */
nassh.GoogleRelay.Tests.addTest('proxyOverride', function(result, cx) {
  const relay = new nassh.GoogleRelay(null,
                                    '--config=google --proxy-host=example.com',
                                    'eu-can-do-it.c.googlers.com',
                                    null, null);

  result.assertEQ(443, relay.proxyPort);
  result.assertEQ('example.com', relay.proxyHost);

  result.pass();
});
