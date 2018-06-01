#!/bin/bash
# Copyright 2018 The Chromium OS Authors. All rights reserved.
# Use of this source code is governed by a BSD-style license that can be
# found in the LICENSE file.

PN="mandoc"
PV="1.14.3"
FILESDIR="$(realpath "${0%/*}")"
source "${FILESDIR}/../common.sh"

A=("${P}.tar.gz")

src_configure() {
  if [[ ! -e Makefile.local ]]; then
    e ./configure || die
  fi
}

src_compile() {
  emake mandoc
}

src_install() {
  # Always reinstall the symlink in case of upgrades.
  e ln -sf "${PWD}/mandoc" "${BUILD_BINDIR}/" || die
}

build
