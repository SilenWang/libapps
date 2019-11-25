// Copyright 2019 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

import {TerminalDisplayManagerElement as Manager} from
    './terminal_display_manager.js';
import {XtermTerminal} from './terminal_xterm.js';

window.addEventListener('DOMContentLoaded', () => {
  // TODO(crbug.com/999028): Make sure system web apps are not discarded as
  // part of the lifecycle API.  This fix used by crosh and nassh is not
  // guaranteed to be a long term solution.
  chrome.tabs.getCurrent(
      (tab) => { chrome.tabs.update(tab.id, {autoDiscardable: false}); });

  lib.registerInit('terminal-private-storage', (onInit) => {
    hterm.defaultStorage = new lib.Storage.TerminalPrivate(onInit);
  });

  // Load i18n messages.
  lib.registerInit('messages', async (onInit) => {
    // Load hterm.messageManager from /_locales/<lang>/messages.json.
    hterm.messageManager.useCrlf = true;
    const url =  lib.f.getURL('/_locales/$1/messages.json');
    await hterm.messageManager.findAndLoadMessages(url);
    onInit();
  });

  lib.init(() => {
    document.querySelector(Manager.is)
        .addEventListener('terminal-window-ready', (event) => {
      const element = document.createElement('div');
      element.style.height = "100%";
      element.style.width = "100%";
      element.addEventListener('terminal-closing', () => {
        event.target.destroySlot(event.detail.slot);
      });
      element.setAttribute('slot', event.detail.slot);
      event.target.appendChild(element);
      window.term_ = new XtermTerminal();
      window.term_.open(element);
    });
    customElements.define(Manager.is, Manager);
  });
});
