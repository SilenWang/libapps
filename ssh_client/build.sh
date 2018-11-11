#!/bin/bash
# Copyright (c) 2012 The Chromium OS Authors. All rights reserved.
# Use of this source code is governed by a BSD-style license that can be
# found in the LICENSE file.

set -xe

make_ver=( $(make -f- v <<<'v:;@echo $(MAKE_VERSION)' | sed 's:\.: :g') )

make_flags=()

ncpus=$(getconf _NPROCESSORS_ONLN || echo 2)
make_flags+=( -j${ncpus} )

# Older versions of make have buggy -O handling.
if [[ ${make_ver[0]} -ge 4 ]]; then
  if [[ ${make_ver[1]} -ge 2 ]]; then
    make_flags+=( -O )
  fi
fi

make "${make_flags[@]}"
make dist
