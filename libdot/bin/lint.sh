#!/bin/bash
# Copyright 2018 The Chromium OS Authors. All rights reserved.
# Use of this source code is governed by a BSD-style license that can be
# found in the LICENSE file.

LIBDOT_DIR="$(dirname -- "$0")/../../libdot"
source "${LIBDOT_DIR}/bin/common.sh"

if [[ $# -eq 0 ]]; then
  cd "$(dirname "$0")"/..
  set -- js/*.js
fi

ret=0

# No linters seem to enforce @return-vs-@returns.
if output=$(grep -qE "@returns" "$@"); then
  printf "Error: use @return, not @returns.\n%s\n\n" "${output}" >&2
  ret=1
fi

eslint "$@" || ret=$?

closure-compiler \
  --checks-only \
  --jscomp_warning=lintChecks \
  --language_in=ECMASCRIPT6_STRICT \
  "$@" || ret=$?

exit ${ret}
