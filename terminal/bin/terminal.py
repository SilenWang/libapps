#!/usr/bin/env python3
# Copyright 2019 The Chromium OS Authors. All rights reserved.
# Use of this source code is governed by a BSD-style license that can be
# found in the LICENSE file.

"""Common terminal util code."""

from pathlib import Path
import sys


BIN_DIR = Path(__file__).resolve().parent
DIR = BIN_DIR.parent
LIBAPPS_DIR = DIR.parent
JS_DIR = DIR / 'js'


sys.path.insert(0, str(LIBAPPS_DIR / 'libdot' / 'bin'))
sys.path.insert(0, str(LIBAPPS_DIR / 'nassh' / 'bin'))

# pylint: disable=unused-import
import libdot  # pylint: disable=wrong-import-position

def link_nassh_files():
    """Symlink some nassh files into the js folder so that we can do linting and
    testing."""
    for name in ('nassh_fs.js', 'nassh_deps.concat.js', 'nassh_deps.rollup.js'):
        try:
            (JS_DIR / name).symlink_to(LIBAPPS_DIR / 'nassh/js' / name)
        except FileExistsError:
            pass


def mkdeps(_opt):
    """Build the required deps for the testing/linting."""
    libdot.run([LIBAPPS_DIR / 'nassh/bin/mkdeps'])
