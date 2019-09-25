// Copyright 2019 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview Exports Polymer elements for visiually dividing a page into
 * sections.
 */
import {polymer} from './nassh_deps.rollup.js';

export class TerminalSettingsCollapsibleSectionElement extends polymer.PolymerElement {
  static get is() { return 'terminal-settings-collapsible-section'; }

  static get template() {
    return polymer.html`
        <style>
        #title {
          cursor: pointer;
          position: relative;
        }

        #title:after {
          content: "▼";
          position: absolute;
          right: 0;
          top: 50%;
          transform: scaleY(.75) translateY(-50%);
        }

        #content {
          display: none;
          position: relative;
        }

        :host([expanded]) #title:after {
          content: "▲";
        }

        :host([expanded]) #content {
          display: block;
        }
        </style>
        <section>
          <div id="title">
            <slot name="title"></slot>
          </div>
          <div id="content">
            <slot></slot>
          </div>
        </section>
    `;
  }
};

export class TerminalSettingsCollapsibleSectionsElement extends polymer.PolymerElement {
  static get is() { return 'terminal-settings-collapsible-sections'; }

  static get template() {
    return polymer.html`
        <style>
          ::slotted(terminal-settings-collapsible-section) {
            border-bottom: 1px solid rgb(222, 222, 222);
            display: block;
          }
        </style>
        <slot on-click="clicked_"></slot>
    `;
  }

  connectedCallback() {
    super.connectedCallback();
    const firstSection = this.firstElementChild;
    if (firstSection) {
      firstSection.setAttribute('expanded', '');
    }
  }

  clicked_(event) {
    this.querySelectorAll('[expanded]')
        .forEach(section => section.removeAttribute('expanded'));
    let section = event.target;
    while (section.parentElement !== this) {
      section = section.parentElement;
    }
    section.setAttribute('expanded', '');
  }
};
