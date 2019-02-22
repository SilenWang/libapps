#!/bin/bash
# Copyright (c) 2012 The Chromium OS Authors. All rights reserved.
# Use of this source code is governed by a BSD-style license that can be
# found in the LICENSE file.

LIBDOT_DIR="$(dirname -- "$0")/../../libdot"
source "${LIBDOT_DIR}/bin/common.sh"

cd "${BIN_DIR}/.."

concat-licenses --search ./../ \
  --unknown \
  --production \
  --title \
'Secure Shell - Open Source License
==================================' \
  --out ./html/licenses.txt
# Ensure that there are no prod dependencies with unknown licence.
# The following command will exit with an error if there are none.
concat-licenses --search ./../ \
  --onlyunknown \
  --production \
  > /dev/null 2>&1
if [ $? -eq 0 ]; then
    concat-licenses --search ./../ \
      --onlyunknown \
      --production \
      --title "Error: The following packages did not specify their licenses:"
    exit 1
fi
concat -i ./concat/nassh_deps.concat \
  -o ./js/nassh_deps.concat.js "$@"
rollup -c
