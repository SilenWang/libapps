// Copyright 2020 The ChromiumOS Authors
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview Bundle up libdot for release.
 */

import rollupGitInfo from 'rollup-plugin-git-info';
import {terser} from 'rollup-plugin-terser';

const plugins = [];
if (process.env.NODE_ENV === 'production') {
  plugins.push(terser());
}

// Common output settings.
const output = {
  // This only disables the '__esModule' symbol hack.
  esModule: false,
  indent: false,
  preferConst: true,
};

// The files we'll build.  The deps target must be first.
let targets = [
  // Deps.
  {
    input: './deps.js',
    output: {
      ...output,
      file: './dist/libdot_deps.js',
      format: 'es',
    },
    plugins: [
      ...plugins,
      rollupGitInfo({
        indent: '  ',
        preferConst: true,
        updateVersion: false,
      }),
    ],
  },

  // Main lib.
  {
    input: './index.js',
    output: {
      ...output,
      banner: '/** @suppress {lintChecks} */',
      file: './dist/libdot.js',
      format: 'iife',
      name: 'lib',
    },
    plugins: [
      ...plugins,
    ],
  },
];

if (process.env.LIBAPPS_DEPS_ONLY !== undefined) {
  targets = targets.slice(0, 1);
}

export default [...targets];
