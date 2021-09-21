// Copyright 2021 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

/**
 * @fileoverview Implementation for the corp-relay@google.com proxy using auth
 *   method direct rather than js-redirect. Used by chrome-untrusted://terminal.
 */

/**
 * Corp Relay implementation using direct auth.
 */
nassh.relay.CorpDirect = class extends nassh.relay.Corp {
  /** @inheritDoc */
  constructor(io, options, location, storage) {
    super(io, options, location, storage);
  }

  /** @inheritDoc */
  redirect() {
  }

  /** @inheritDoc */
  async init() {
    const proxyUrl = lib.f.replaceVars(
      'https://%(host):%(port)/cookie?version=2', {
        host: this.proxyHost,
        port: this.proxyPort,
      });

    // Since the proxy settings are coming from the user, make sure we catch bad
    // values (hostnames/etc...) directly.
    try {
      // eslint-disable-next-line no-new
      new URL(proxyUrl);
    } catch (e) {
      this.io_.println(e);
      this.io_.println(proxyUrl);
      return false;
    }

    // 1. Query for endpoint. This will fail if ticket or master cookie not set.
    try {
      await this.queryEndpoint(proxyUrl);
      return true;
    } catch (e) {
      console.warn('Refresh ticket and query endpoint again', e.message);
    }

    // 2. Refresh ticket and query for endpoint again.
    try {
      await this.refreshTicket(proxyUrl);
      await this.queryEndpoint(proxyUrl);
      return true;
    } catch (e) {
      console.warn('Login and query endpoint again', e.message);
    }

    // 3. Show a login popup, then query for endpoint.
    try {
      await this.showLoginPopup(proxyUrl);
      await this.queryEndpoint(proxyUrl);
      return true;
    } catch (e) {
      console.warn('Error in login and query endpoint', e);
      return false;
    }
  }

  /**
   * Query proxy using 'method=direct' for endpoint. We must include
   * credentials (cookies) and cors in order to read the json response.
   * This fetch request will only succeed if we already have a valid
   * master cookie and ticket. If cookies are invalid, the proxy server
   * will redirect us to login.corp.google.com which will fail with
   * cors issues. In such a case, we will first attempt refreshTicket(),
   * or finally showLoginPopup() and reattempt this function.
   *
   * @param {string} proxy Proxy url to connect to.
   */
  async queryEndpoint(proxy) {
    const url = proxy + '&method=direct';
    const res = await fetch(url, {credentials: 'include'});
    // Skip leading invalid `)]}'\n`.
    const text = await res.text();
    const start = text.indexOf('{');
    const params = JSON.parse(text.substring(start));
    const endpoint = params['endpoint'];
    if (endpoint) {
      const [host, port] = endpoint.split(':');
      this.io_.println(nassh.msg('FOUND_RELAY', [endpoint]));
      this.relayServer = 'https://' + endpoint + '/';
      this.relayServerSocket = 'wss://' + endpoint + '/';
      return;
    }
    throw new Error(params['error'] || 'No endpoint from ' + proxy);
  }

  /**
   * Fetch from proxy in no-cors in order to allow redirects to
   * login.corp.google.com where a valid master cookie ill be used to issue
   * a ticket.
   *
   * @param {string} proxy Proxy url to connect to.
   */
  async refreshTicket(proxy) {
    const url = proxy + '&method=direct';
    await fetch(url, {credentials: 'include', mode: 'no-cors'});
  }

  /**
   * Open a popup window for the proxy with 'method=sendmessage'.  This will
   * redirect to login.corp.google.com where users can reauthenticate (password,
   * gnubby), and return back to the proxy with a valid ticket. By using
   * 'method=sendmessage', the proxy will close the popup, and a subsequent
   * call to queryProxy() should succeed.
   *
   * @param {string} proxy Proxy url to connect to.
   */
  async showLoginPopup(proxy) {
    const url = proxy + '&method=sendmessage&ext=' +
                encodeURIComponent(this.location.origin);
    const width = 1000;
    const height = 550;
    const left = (screen.width - width) / 2;
    const top = (screen.height - height) / 2;
    const features = lib.f.replaceVars(
        'titlebar=no,width=%(width),height=%(height),top=%(top),left=%(left)',
        {width, height, top, left});
    const popup = lib.f.openWindow(url, '_blank', features);
    if (!popup) {
      throw new Error('Could not create login popup');
    }
    await new Promise((resolve) => {
      const poll = window.setInterval(() => {
        if (popup.closed) {
          window.clearInterval(poll);
          resolve();
        }
      }, 200);
    });
  }
};
