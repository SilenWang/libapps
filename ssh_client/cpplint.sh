#!/bin/bash
# Copyright 2017 The Chromium OS Authors. All rights reserved.
# Use of this source code is governed by a BSD-style license that can be
# found in the LICENSE file.

# TODO: Should prob sort out the /int and /casting warnings.
if [[ $# -eq 0 ]]; then
	cd "${0%/*}"
	set -- src/*.cc src/*.h
fi
exec \
	cpplint.py \
	--filter=-build/header_guard,-build/include,-runtime/int,-readability/casting,-readability/todo \
	"$@"
