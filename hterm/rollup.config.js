// Copyright 2020 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview Bundle up for release.
 */

import rollupGitInfo from 'rollup-plugin-git-info';
import html from 'rollup-plugin-html';
import image from '@rollup/plugin-image';
import {terser} from 'rollup-plugin-terser';
import url from '@rollup/plugin-url';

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
      file: './dist/deps.js',
      format: 'es',
    },
    plugins: [
      ...plugins,
      rollupGitInfo(),
      html(),
      image(),
      url({include: ['**/*.ogg']}),
    ],
  },

  // Main lib.
  {
    input: './js/index.js',
    output: {
      ...output,
      file: './dist/hterm.js',
      format: 'iife',
      name: 'hterm',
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
