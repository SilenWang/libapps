#!/bin/bash
# Copyright 2018 The Chromium OS Authors. All rights reserved.
# Use of this source code is governed by a BSD-style license that can be
# found in the LICENSE file.

PN="zlib"
PV="1.2.11"
FILESDIR="$(realpath "${0%/*}")"
source "${FILESDIR}/../common.sh"

A=("${P}.tar.gz")

src_configure() {
#  pnacl_env
#  webports_env
  wasm_env

  if [[ ! -e configure.log ]]; then
    if ! e ./configure --static --prefix=/; then
      cat configure.log
      rm -f configure.log
      die
    fi
  fi
}

src_compile() {
  emake libz.a
}

src_install() {
  emake install DESTDIR="${SYSROOT}"
}

build
