#!/bin/bash
# Copyright 2018 The Chromium OS Authors. All rights reserved.
# Use of this source code is governed by a BSD-style license that can be
# found in the LICENSE file.

PN="openssh"
PV="7.5p1"
FILESDIR="$(realpath "${0%/*}")"
source "${FILESDIR}/../common.sh"

A=("${P}.tar.gz")
PATCHES=("${FILESDIR}/${P}.patch")

src_configure() {
  pnacl_env
  webports_env

  readonly NACL_TOOLCHAIN_INSTALL=${NACL_TOOLCHAIN_ROOT}/le32-nacl

  readonly WEBPORTS_PREFIX=${NACL_TOOLCHAIN_INSTALL}/usr
  readonly WEBPORTS_INCLUDE=${WEBPORTS_PREFIX}/include
  readonly WEBPORTS_LIBDIR=${WEBPORTS_PREFIX}/lib
  readonly WEBPORTS_BIN=${WEBPORTS_PREFIX}/bin

  export PKG_CONFIG_LIBDIR=${WEBPORTS_LIBDIR}
  export PKG_CONFIG_PATH=${PKG_CONFIG_LIBDIR}/pkgconfig
  export PATH=${NACL_BIN_PATH}:${PATH}

  local libs=( -lglibc-compat )
  local cflags=(
    -DHAVE_SIGACTION -DHAVE_TRUNCATE
    -DHAVE_SETSID -DHAVE_GETNAMEINFO -DHAVE_GETADDRINFO
    -DHAVE_GETCWD -DHAVE_STATVFS -DHAVE_FSTATVFS
    -DHAVE_ENDGRENT -DHAVE_FD_MASK -include sys/cdefs.h
    ${NACL_CPPFLAGS}
    -I"${WEBPORTS_INCLUDE}/glibc-compat"
  )
  local configure_flags=(
    --host=nacl

    # The prefix path matches what is used at runtime.
    --prefix='/'

    # Log related settings.
    --disable-lastlog
    --disable-{u,w}tmp{,x}
    --disable-putut{,x}line

    # Various toolchain settings.
    --without-rpath
    --without-Werror

    # Features we don't use.
    --without-audit
    --without-ldns
    --without-libedit
    --without-pam
    --without-sandbox
    --without-selinux
    --without-shadow
    --without-skey
    --without-ssh1
    --without-ssl-engine

    # Features we want.
    --with-openssl  # Needed for DSA/RSA key support.
    --with-zlib --without-zlib-version-check

    # These don't work with newlib (used in PNaCl).
    --without-stackprotect
    --without-hardening
  )
  export ac_cv_func_inet_aton=no
  export ac_cv_func_inet_ntoa=no
  export ac_cv_func_inet_ntop=no

  if [[ ! -e Makefile ]]; then
    e ./configure \
      --cache-file="../config.cache" \
      CFLAGS="${cflags[*]}" \
      LIBS="${libs[*]}" \
      "${configure_flags[@]}" || die
  fi
}

src_compile() {
  local objects=(
    ssh.o readconf.o clientloop.o sshtty.o sshconnect.o sshconnect1.o
    sshconnect2.o mux.o
  )
  # Will fail on link stage due to missing reference to main - it is expected.
  (
  die() { :; }
  emake \
    "${objects[@]}" \
    libssh.a \
    openbsd-compat/libopenbsd-compat.a
  )
  e ${AR} rcs libopenssh.a "${objects[@]}" || die
}

src_install() {
  local destdir="${OUTPUT}/openssh/${PV%p*}"
  e mkdir -p "${destdir}" || die
  e cp -a libopenssh.a libssh.a openbsd-compat/libopenbsd-compat.a "${destdir}" || die
}

build
