#!/usr/bin/env python3
# -*- coding: utf-8 -*-
# Copyright 2019 The Chromium OS Authors. All rights reserved.
# Use of this source code is governed by a BSD-style license that can be
# found in the LICENSE file.

"""Common hterm util code."""

from __future__ import print_function

import glob
import os
import sys


BIN_DIR = os.path.dirname(os.path.realpath(__file__))
DIR = os.path.dirname(BIN_DIR)
LIBAPPS_DIR = os.path.dirname(DIR)


def jsfiles(exclude_tests=False):
    """List of paths to lint."""
    # All files in js/*.js.
    # Sort to ensure hterm.js comes before hterm_other.js, etc.
    exclude = []
    if exclude_tests:
        exclude += glob.glob(os.path.join(DIR, 'js/*test*.js'))
    return sorted(os.path.relpath(x, os.getcwd())
                  for x in glob.glob(os.path.join(DIR, 'js/*.js'))
                  if x not in exclude)


sys.path.insert(0, os.path.join(LIBAPPS_DIR, 'libdot', 'bin'))

# pylint: disable=unused-import
import libdot  # pylint: disable=wrong-import-position
