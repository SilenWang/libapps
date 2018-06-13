#!/usr/bin/env python3
# -*- coding: utf-8 -*-
# Copyright 2018 The Chromium OS Authors. All rights reserved.
# Use of this source code is governed by a BSD-style license that can be
# found in the LICENSE file.

"""Minify the translation messages.

These files don't need to be readable when shipped as no one looks at them
directly, and there's a bunch of metadata that are only for translators.
"""

from __future__ import print_function

import argparse
import json
import re
import sys


def minify(path, inplace=False):
    """Minify translation."""
    with open(path) as fp:
        data = json.loads(fp.read())

    # Strip out the 'message' and 'placeholders' metadata.
    for msg in data.values():
        msg.pop('description', None)
        msg.pop('placeholders', None)

    # Throw away all whitespace.
    formatted = json.dumps(data, ensure_ascii=False, indent=None,
                           separators=(',', ':'))

    if inplace:
        with open(path, 'w') as fp:
            fp.write(formatted)
    else:
        sys.stdout.write(formatted + '\n')


def get_parser():
    """Get a command line parser."""
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('-i', '--inplace', default=False, action='store_true',
                        help='Modify files inline rather than writing stdout.')
    parser.add_argument('files', nargs='+', metavar='files',
                        help='The translations to format.')
    return parser


def main(argv):
    parser = get_parser()
    opts = parser.parse_args(argv)

    for path in opts.files:
        minify(path, opts.inplace)


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
