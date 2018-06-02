#!/bin/bash
# Copyright 2018 The Chromium OS Authors. All rights reserved.
# Use of this source code is governed by a BSD-style license that can be
# found in the LICENSE file.

PN="emsdk"
PV="git"
FILESDIR="$(realpath "${0%/*}")"
source "${FILESDIR}/../common.sh"

GIT_URI="https://github.com/juj/emsdk"

MY_PV="1.38.4"

src_unpack() {
  git_fetch "${GIT_URI}" "${S}"
}

src_compile() {
  local pkg
  for pkg in "emscripten-${MY_PV}" "clang-e${MY_PV}-64bit"; do
    e ./emsdk install --enable-wasm "${pkg}" || die
    e ./emsdk activate "${pkg}" || die
  done
}

src_install() {
  e ln -sfT "${S}" "${OUTPUT}/${PN}" || die
}

build
