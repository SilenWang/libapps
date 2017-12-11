#!/bin/bash
# Copyright 2018 The Chromium OS Authors. All rights reserved.
# Use of this source code is governed by a BSD-style license that can be
# found in the LICENSE file.

if [[ $# -eq 0 ]]; then
  cd "$(dirname "$0")"/..
  set -- js/*.js
fi

ret=0

# No linters seem to enforce @return-vs-@returns.
if output=$(grep -qE "@(arg|returns)" "$@"); then
  printf "Error: use @param/@return, not @arg/@returns.\n%s\n\n" "${output}" >&2
  ret=1
fi

eslint "$@" || ret=$?

closure-compiler \
  --checks-only \
  --jscomp_warning=lintChecks \
  --language_in=ECMASCRIPT6_STRICT \
  "$@" || ret=$?

exit ${ret}
