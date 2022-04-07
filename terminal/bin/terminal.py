#!/usr/bin/env python3
# Copyright 2019 The Chromium OS Authors. All rights reserved.
# Use of this source code is governed by a BSD-style license that can be
# found in the LICENSE file.

"""Common terminal util code."""

import logging
import sys
from contextlib import contextmanager
from pathlib import Path


BIN_DIR = Path(__file__).resolve().parent
DIR = BIN_DIR.parent
LIBAPPS_DIR = DIR.parent
NASSH_DIR = LIBAPPS_DIR / 'nassh'
JS_DIR = DIR / 'js'


sys.path.insert(0, str(LIBAPPS_DIR / 'libdot' / 'bin'))
sys.path.insert(0, str(LIBAPPS_DIR / 'nassh' / 'bin'))

# pylint: disable=unused-import
import libdot  # pylint: disable=wrong-import-position


@contextmanager
def symlink_nassh_files():
    """A context manager to symlink nassh files.

    All the symlinked files will be deleted when the context manager closes.
    """
    filenames = []

    pathes = {
        p for p in (NASSH_DIR / 'js').glob('*.js')
        if 'test' not in p.name
    }
    # Manually adding them since they might not exist until mkdeps() is run.
    pathes.add(NASSH_DIR / 'js/nassh_deps.concat.js')
    pathes.add(NASSH_DIR / 'js/nassh_deps.rollup.js')

    logging.info('symlinking nassh files')
    for path in pathes:
        try:
            (JS_DIR / path.name).symlink_to(path)
        except FileExistsError:
            logging.warning('file %s already exists in terminal/js', path.name)
        else:
            filenames.append(path.name)

    yield

    logging.info('removing symlinked files')
    for filename in filenames:
        (JS_DIR / filename).unlink()


def mkdeps(_opt):
    """Build the required deps for the testing/linting."""
    libdot.run([NASSH_DIR / 'bin/mkdeps'])
