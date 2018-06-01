#!/bin/bash
# Copyright 2018 The Chromium OS Authors. All rights reserved.
# Use of this source code is governed by a BSD-style license that can be
# found in the LICENSE file.

PN="webports"
PV="49"
FILESDIR="$(realpath "${0%/*}")"
source "${FILESDIR}/../common.sh"

S="${WORKDIR}/src"
PATH="${OUTPUT}/depot_tools:${PATH}"

GIR_URI="https://chromium.googlesource.com/webports.git"

src_unpack() {
  banner "Pulling ${HOMEPAGE} into ${S}"
  if [[ ! -d "${S}" ]]; then
    e gclient config --name=src "${GIT_URI}"
  fi
  e gclient sync -D -n --jobs=8 -r "src@pepper_${PV}"
}

src_configure() {
  e gclient runhooks

  pnacl_env
}

src_compile() {
  emake openssl zlib jsoncpp
}

src_install() {
  e ln -sfT "${S}" "${OUTPUT}/webports" || die
}

build
