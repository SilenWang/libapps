// Copyright 2019 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview Defines mocks to be used in tests of the Terminal Settings
 * page.
 */

export class MockPreferenceManager {
  constructor() {
    this.values_ = {};
    this.observers_ = {};
  }

  set(key, value) {
    this.values_[key] = value;
    if (key in this.observers_) {
      this.observers_[key](value);
    }
  }

  get(key) {
   return this.values_[key];
  }

  addObserver(key, observer) {
    this.observers_[key] = observer;
  }

  removeObserver(key, observer) {
    delete this.observers_[key];
  }
}
