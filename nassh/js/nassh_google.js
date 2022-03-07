// Copyright 2020 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

/**
 * @fileoverview Misc logic for Google-specific integration.
 */

/** @const */
nassh.goog = {};

/**
 * Namespace for the combined security key extension (SKE).
 *
 * @const
 */
nassh.goog.ske = {};

/**
 * The different certificate slots in the gnubby.
 * @enum {number}
 */
nassh.goog.ske.slots = {
  CORP_NORMAL_CERT_SLOT: 0,
  PROD_NORMAL_CERT_SLOT: 1,
  CORP_EMRGCY_CERT_SLOT: 2,
  PROD_EMRGCY_CERT_SLOT: 3,
  NON_ROTATING_SLOT: 4,
  SSO_SLOT: 5,
  E2E_NO_CONSUME_SLOT: 6,
  E2E_CONSUME_SLOT: 7,
};

/**
 * The default extension id for talking to SKE.
 *
 * @type {string}
 */
nassh.goog.ske.defaultExtension = '';

/**
 * Find a usable SKE.
 */
nassh.goog.ske.findExtension = async function() {
  // If we're not in an extension context, nothing to do.
  if (!window.chrome || !chrome.runtime) {
    return;
  }

  // The possible extensions.
  // The order matches the SKE team preferences: https://crbug.com/1275205
  const extensions = [
    'ckcendljdlmgnhghiaomidhiiclmapok',  // v3 ext (dev)
    'lfboplenmmjcmpbkeemecobbadnmpfhi',  // v3 ext (stable)
  ];

  // Ping the extension to see if it's installed/enabled/alive.
  const check = (id) => {
    return nassh.runtimeSendMessage(id, {'type': 'HELLO'}).then((result) => {
      // If the probe worked, return the id, else return nothing so we can
      // clear out all the pending promises.
      if (result !== undefined && result['type'] === 'HELLO') {
        return id;
      }
    }).catch((e) => {});
  };

  return Promise.all(extensions.map(check)).then((results) => {
    console.log(`ske probe results: ${results}`);
    for (let i = 0; i < extensions.length; ++i) {
      const extId = extensions[i];
      if (results.includes(extId)) {
        nassh.goog.ske.defaultExtension = nassh.goog.gnubby.defaultExtension =
          nassh.goog.gcse.defaultExtension = extId;
        return true;
      }
    }
  });
};

nassh.goog.ske.refresh = async function(io) {
  io.print(nassh.msg('SSH_CERT_CHECK_START'));

  let result;
  try {
    result = await nassh.runtimeSendMessage(
        nassh.goog.ske.defaultExtension, {
          action: 'cert_status_request',
          slot: nassh.goog.ske.slots.CORP_NORMAL_CERT_SLOT,
        });
  } catch (e) {
    io.println(nassh.msg('SSH_CERT_CHECK_ERROR', [e]));
    return false;
  }

  if (result.type !== 'error_response') {
    // Refresh the certificate if it expires in the next hour.
    const now = new Date().getTime() / 1000;
    const hoursLeft = Math.floor((result.expiry - now) / 60 / 60);
    io.println(nassh.msg('SSH_CERT_CHECK_RESULT', [hoursLeft]));
    if (hoursLeft < 1) {
      io.showOverlay(nassh.msg('SSH_CERT_CHECK_REFRESH'));
      result = await nassh.runtimeSendMessage(
          nassh.goog.ske.defaultExtension, {
            action: 'get_new_cert_request',
            slot: nassh.goog.ske.slots.CORP_NORMAL_CERT_SLOT,
          });
      // Fall thru.
    }
  }

  if (result.type === 'error_response') {
    io.println(nassh.msg(
        'SSH_CERT_CHECK_ERROR',
        [`${result.errorReason} ${result.errorDetail}`]));
    return false;
  }

  return true;
};

/**
 * Namespace for the gnubby extension.
 *
 * @const
 */
nassh.goog.gnubby = {};

/**
 * The default extension id for talking to the gnubby.
 *
 * Users can override this if needed on a per-connection basis, but probing
 * allows us to easily adapt based on whatever is installed.
 *
 * @type {string}
 */
nassh.goog.gnubby.defaultExtension = '';

/**
 * Find a usable gnubby extension.
 */
nassh.goog.gnubby.findExtension = function() {
  // If we're not in an extension context, nothing to do.
  if (!window.chrome || !chrome.runtime) {
    return;
  }

  // The possible gnubby extensions.
  const stableAppId = 'beknehfpfkghjoafdifaflglpjkojoco';
  const stableExtId = 'lkjlajklkdhaneeelolkfgbpikkgnkpk';
  // The order matches the gnubby team preferences: https://crbug.com/902588
  // Prefer the extension over the app, and dev over stable.
  const extensions = [
    'klnjmillfildbbimkincljmfoepfhjjj',  // extension (dev)
    stableExtId,                         // extension (stable)
    'dlfcjilkjfhdnfiecknlnddkmmiofjbg',  // app (dev)
    stableAppId,                         // app (stable)
    'kmendfapggjehodndflmmgagdbamhnfd',  // component
  ];

  // Ping the extension to see if it's installed/enabled/alive.
  const check = (id) => {
    return nassh.runtimeSendMessage(id, {'type': 'HELLO'}).then((result) => {
    console.log(id, result);
      // If the probe worked, return the id, else return nothing so we can
      // clear out all the pending promises.
      if (result !== undefined) {
        if (result['rc'] === 0 || result['type'] === 'HELLO') {
          return id;
        }
      }
    }).catch((e) => {});
  };

  // Guess a reasonable default based on the OS.
  nassh.goog.gnubby.defaultExtension =
      (hterm.os == 'cros' ? stableAppId : stableExtId);

  // We don't set a timeout here as it doesn't block overall execution.
  Promise.all(extensions.map(check)).then((results) => {
    console.log(`gnubby probe results: ${results}`);
    for (let i = 0; i < extensions.length; ++i) {
      const extId = extensions[i];
      if (results.includes(extId)) {
        nassh.goog.gnubby.defaultExtension = extId;
        break;
      }
    }
  });
};

/** @const */
nassh.goog.gcse = {};

/**
 * The default extension id for managing certs.
 *
 * We default to the stable version.  If the dev version is available, we'll
 * switch on the fly below.  We don't currently allow people to control this.
 * This aligns with the gnubby team preferences: https://crbug.com/902588
 *
 * @type {string}
 */
nassh.goog.gcse.defaultExtension = 'cfmgaohenjcikllcgjpepfadgbflcjof';

/**
 * Find a usable GCSE extension.
 */
nassh.goog.gcse.findExtension = function() {
  // If we're not in an extension context, nothing to do.
  if (!window.chrome || !chrome.runtime) {
    return;
  }

  const devId = 'oncenbbimcccjedkmajnncfllmbnmbnp';

  // Ping the dev extension to see if it's installed/enabled/alive.
  nassh.runtimeSendMessage(devId, {'action': 'hello'}).then((result) => {
    // If the probe worked, return the id, else return nothing so we can
    // clear out all the pending promises.  We don't check the value of the
    // status field as it will be "error" which is confusing -- while the
    // "hello" action is specifically reserved, it isn't handled :).
    if (result !== undefined && result['status']) {
      console.log(`found GCSE dev extension ${devId}`);
      nassh.goog.gcse.defaultExtension = devId;
    }
  }).catch((e) => {});
};

/**
 * Try to refresh the SSH cert if it's old.
 *
 * If the request works, we'll wait for it, otherwise we'll continue on even if
 * we received an error.  Messages will be logged, but we won't throw errors.
 *
 * @param {!hterm.Terminal.IO} io Handle to the terminal for showing status.
 * @return {!Promise<void>} Resolve once things are in sync.
 */
nassh.goog.gcse.refresh = function(io) {
  if (nassh.goog.gcse.defaultExtension === nassh.goog.ske.defaultExtension) {
    return nassh.goog.ske.refresh(io);
  }

  io.print(nassh.msg('SSH_CERT_CHECK_START'));
  return nassh.runtimeSendMessage(nassh.goog.gcse.defaultExtension,
                                  {'action': 'certificate_expiry'})
    .then((result) => {
      if (result.status === 'OK') {
        // Refresh the certificate if it expires in the next hour.
        const now = new Date().getTime() / 1000;
        const hoursLeft = Math.floor((result.expires - now) / 60 / 60);
        io.println(nassh.msg('SSH_CERT_CHECK_RESULT', [hoursLeft]));
        if (hoursLeft < 1) {
          io.showOverlay(nassh.msg('SSH_CERT_CHECK_REFRESH'));
          return nassh.runtimeSendMessage(
              nassh.goog.gcse.defaultExtension,
              {action: 'request_certificate', wait: true});
        }
      } else {
        io.println(nassh.msg('SSH_CERT_CHECK_ERROR', [result.error]));
      }
    })
    .catch((result) => io.println(nassh.msg('SSH_CERT_CHECK_ERROR', [result])));
};

/**
 * Register various Google extension probing.
 *
 * This could take time to resolve, so do it as part of start up.
 * It resolves using promises in the background, so this is OK.
 */
lib.registerInit('goog init', async () => {
  const ske = await nassh.goog.ske.findExtension();
  if (ske !== true) {
    nassh.goog.gnubby.findExtension();
    nassh.goog.gcse.findExtension();
  }
});
