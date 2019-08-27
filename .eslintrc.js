// Copyright 2017 The Chromium Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

module.exports = {
  'root': true,
  'env': {
    'browser': true,
    // This allows the runtime environment (i.e. objects).
    'es6': true
  },
  'parserOptions': {
    // This sets the syntax parsing level.
    'ecmaVersion': 2018,
  },
  'rules': {
    // Enabled checks.
    'no-extra-semi': 'error',
    'no-new-wrappers': 'error',
    'no-restricted-properties': [
      'error',
      {
        'object': 'document',
        'property': 'getElementById',
        'message': 'Use $(\'id\') or getSVGElement(\'id\') ' +
                       'from chrome://resources/js/util.js instead of ' +
                       'document.getElementById(\'id\')',
      },
    ],
    'semi': ['error', 'always'],

    // TODO(dpapad): Add more checks according to our styleguide.
  },
};
