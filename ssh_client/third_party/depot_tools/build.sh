#!/bin/bash
# Copyright 2018 The Chromium OS Authors. All rights reserved.
# Use of this source code is governed by a BSD-style license that can be
# found in the LICENSE file.

PN="depot_tools"
PV="git"
FILESDIR="$(realpath "${0%/*}")"
source "${FILESDIR}/../common.sh"

GIT_URI="https://chromium.googlesource.com/chromium/tools/depot_tools.git"

src_unpack() {
  git_fetch "${GIT_URI}" "${S}"
}

src_compile() {
  e ./ensure_bootstrap
}

src_install() {
  e ln -sfT "${S}" "${OUTPUT}/depot_tools" || die
}

build
