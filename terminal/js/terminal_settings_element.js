// Copyright 2019 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview Exports the base class for terminal settings elements.
 * This element automatically handles data binding between the managed
 * preferences and the preferences being displayed in the ui.
 *
 * @suppress {moduleLoad}
 */
import {LitElement} from './lit_element.js';

export class TerminalSettingsElement extends LitElement {
  constructor() {
    super();

    /**
     * Optional preference value to bind this element to.  This element will be
     * initialized with the existing pref value, and updated on any changes to
     * the pref.  Updates to this element signalled by calling |uiUpdated_|
     * will be written to the pref.
     *
     * @type {?string}
     */
    this.preference = null;
    /** @protected {*} */
    this.value;
    this.boundPreferenceChanged_ = this.preferenceChanged_.bind(this);
  }

  /**
   * Initialize element from preference if set, else initialize with value.
   *
   * @override
   */
  connectedCallback() {
    super.connectedCallback();

    if (this.preference) {
      this.preferenceChanged_(
          window.preferenceManager.get(this.preference));
      window.preferenceManager.addObserver(
          this.preference,
          this.boundPreferenceChanged_);
    } else {
      this.preferenceChanged_(this.value);
    }
  }

  /** @override */
  disconnectedCallback() {
    super.disconnectedCallback();

    if (this.preference) {
      window.preferenceManager.removeObserver(
          this.preference,
          this.boundPreferenceChanged_);
    }
  }

  /**
   * Update preferences if preference is set, dispatch 'ui-changed' event.
   *
   * @param {*} value
   * @protected
   */
  uiChanged_(value) {
    this.value = value;
    if (this.preference) {
      window.preferenceManager.set(this.preference, value);
    }
    this.dispatchEvent(new CustomEvent('ui-changed'));
  }

  /**
   * @param {*} value
   * @protected
   */
  preferenceChanged_(value) {
    this.value = value;
  }
}
