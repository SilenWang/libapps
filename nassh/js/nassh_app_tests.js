// Copyright 2019 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

/**
 * @fileoverview Test suite for the App.
 */

describe('nassh_app_tests.js', () => {

beforeEach(function() {
  this.app = new nassh.App();
});

/**
 * Smoke test for installOmnibox handler.
 */
it('omnibox-install', function() {
  const EventMock = function() {
    this.addListener = (func) => { this.func = func; };
  };
  const omnibox = {
    setDefaultSuggestion: function(suggestion) {
      this.suggestion = suggestion;
    },
    onInputStarted: new EventMock(),
    onInputChanged: new EventMock(),
    onInputEntered: new EventMock(),
    onInputCancelled: new EventMock(),
  };
  this.app.installOmnibox(omnibox);

  assert.deepEqual(omnibox.suggestion, {description: 'OMNIBOX_DEFAULT'});
  assert.isDefined(omnibox.onInputStarted.func);
  assert.isDefined(omnibox.onInputChanged.func);
  assert.isDefined(omnibox.onInputEntered.func);
  assert.isDefined(omnibox.onInputCancelled.func);
});

/**
 * Verify OnInputStarted callback with null data.
 */
it('omnibox-input-started-null', function(done) {
  const local = new lib.Storage.Local();
  chrome.storage = {
    local: {
      get: (item, callback) => {
        setTimeout(() => {
          assert.deepEqual([], this.app.omniMatches_);
          assert.isNull(this.app.omniDefault_);
          done();
        });
        return local.getItem(item, callback);
      },
    },
  };
  this.app.omniboxOnInputStarted_();
});

it('omnibox-input-started-profile', function(done) {
  const profile = this.app.prefs_.createProfile();
  const omniResult = {
    id: profile.id,
    uhp: 'root@localhost',
    desc: 'my desc',
  };
  profile.set('username', 'root');
  profile.set('hostname', 'localhost');
  profile.set('description', 'my desc');

  const local = new lib.Storage.Local();
  chrome.storage = {
    local: {
      get: (item, callback) => {
        setTimeout(() => {
          assert.deepStrictEqual([omniResult], this.app.omniMatches_);
          assert.isNull(this.app.omniDefault_);
          done();
        });
        return local.getItem(item, callback);
      },
    },
  };

  local.setItem('/nassh/connectDialog/lastProfileId', profile.id);
  this.app.omniboxOnInputStarted_();
});

});
