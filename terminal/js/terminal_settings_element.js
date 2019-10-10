// Copyright 2019 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview Exports the base class for terminal settings Polymer elements.
 * This element automatically handles data binding between the managed
 * preferences and the preferences being displayed in the ui.
 *
 */
import {PolymerElement} from './polymer.js';

export class TerminalSettingsElement extends PolymerElement {
  constructor() {
    super();

    /** @type {string} */
    this.preference;
    /** @protected {string|boolean|number|null|undefined} */
    this.preferenceValue_;
    /** @protected {string|boolean|number|undefined} */
    this.uiValue_;
    this.boundPreferenceChanged_ = this.preferenceChanged_.bind(this);
  }

  /** @override */
  connectedCallback() {
    super.connectedCallback();

    this.preferenceChanged_(
        window.preferenceManager.get(this.preference));
    window.preferenceManager.addObserver(
        this.preference,
        this.boundPreferenceChanged_);
  }

  /** @override */
  disconnectedCallback() {
    super.disconnectedCallback();

    window.preferenceManager.removeObserver(
        this.preference,
        this.boundPreferenceChanged_);
  }

  /** @return {boolean} */
  isConsistent() {
    return this.preferenceValue_ === this.uiValue_;
  }

  /** @protected */
  onUiChanged_() {
    window.preferenceManager.set(this.preference, this.uiValue_);
  }

  /**
   * @param {string|boolean|number} value
   * @private
   */
  preferenceChanged_(value) {
    this.preferenceValue_ = this.uiValue_ = value;
  }
}
