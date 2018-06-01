#!/bin/bash
# Copyright 2018 The Chromium OS Authors. All rights reserved.
# Use of this source code is governed by a BSD-style license that can be
# found in the LICENSE file.

PN="naclsdk"
PV="49.0.2623.87"
FILESDIR="$(realpath "${0%/*}")"
source "${FILESDIR}/../common.sh"

S="${WORKDIR}/pepper_${PV%%.*}"
NACL_URI="https://commondatastorage.googleapis.com/nativeclient-mirror/nacl/nacl_sdk/${PV}/naclsdk_linux.tar.bz2"

src_unpack() {
  fetch_uri "${NACL_URI}" "${P}.tar.bz2"
  unpack "${P}.tar.bz2"
}

src_install() {
  e ln -sfT "${S}" "${OUTPUT}/naclsdk" || die
}

build
