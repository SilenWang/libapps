#!/bin/bash
# Copyright 2018 The Chromium OS Authors. All rights reserved.
# Use of this source code is governed by a BSD-style license that can be
# found in the LICENSE file.

# Path to the ssh_client/ top level source directory.
TOP_SRCDIR="$(realpath "$(dirname "$(readlink -f "$0")")/../..")"

# Print an argv in a way that can be copied & pasted, and is human readable.
# Usage: echo_cmd <arguments>
echo_cmd() {
  local arg
  for arg in "$@"; do
    # Should be good enough.  Fingers crossed.
    if [[ "${arg}" == *" "* ]]; then
      arg="\"${arg}\""
    fi

    printf '%s ' "${arg}"
  done
  echo
}

# Print a command and then run it.
# Usage: e <command>
e() {
  echo_cmd '$' "$@"
  "$@"
}

# Manage the directory stack with error checking.
#
# Passing a path is for pushd behavior.
# Usage: pd "/some/path"
#
# Passing no arguments is for popd behavior.
# Usage: pd
pd() {
  case $# in
  0) popd >/dev/null;;
  1) pushd "$1" >/dev/null || die "Could not change to $1";;
  *) die "pushd/popd: too many arguments";;
  esac
}

# Display a banner with a bit more prominence.
# Usage: banner "Some message for the user"
banner() {
  echo ">>> ${P}: $*"
}

# Show an error message.
# Usage: error "Something bad!"
error() {
  echo "ERROR: $*" >&2
}

# Halt execution after showing an error message.
# Usage: die "Something fatal!"
die() {
  if [[ $# -eq 0 ]]; then
    set -- "Aborting after fatal error"
  fi
  error "$*"
  exit 1
}

# Download a file into the cache from a specific URI.
# Usage: fetch_uri <uri> [local filename]
fetch_uri() {
  local uri="$1"
  local file="${2:-${uri##*/}}"
  local distfile="${DISTDIR}/${file}"

  if [[ ! -e "${distfile}" ]]; then
    banner "Downloading ${uri} to ${distfile}"
    mkdir -p "${DISTDIR}" || die
    e wget "${uri}" -O "${distfile}.tmp" || die
    mv "${distfile}.tmp" "${distfile}" || die
  fi
}

# Fetch a file into the cache from the common mirror.
# Usage: fetch <file>
fetch() {
  local file="$1"
  fetch_uri "${SRC_URI_MIRROR}/${file}"
}

# Unpack a file from the cache into the current directory.
# Usage: unpack <file>
unpack() {
  local file="$1"
  local distfile="${DISTDIR}/${file}"
  local stamp="${WORKDIR}/.stamp.unpacked.${file}"

  if [[ ! -e "${stamp}" ]]; then
    banner "Unpacking ${file} to ${WORKDIR}"
    e tar xf "${distfile}" -C "${WORKDIR}" || die
    touch "${stamp}"
  else
    banner "Skipping unpack of ${file}"
  fi
}

# Clone/update a git repo.
# Usage: git_fetch <uri> <local path>
git_fetch() {
  local uri="$1"
  local output="$2"

  banner "Pulling ${uri} into ${output}"
  if [[ -d "${output}" ]]; then
    cd "${output}" || die
    e git pull
  else
    e git clone --depth=1 "${uri}" "${output}"
  fi
}

# Run make and automatically abort if it fails.
# Usage: emake [make args]
emake() {
  e make "${MAKEOPTS[@]}" "$@" || die "make $* failed"
}

# List of files to automatically download.
A=()

# Download and unpack archives.
# Usage: src_unpack
src_unpack() {
  # If the dir doesn't exist, assume we need to recreate most stuff.
  if [[ ! -d "${S}" ]]; then
    rm -f "${WORKDIR}"/.stamp.*
  fi

  local a
  for a in "${A[@]}"; do
    fetch "${a}"
    unpack "${a}"
  done
}

# List of patches to automatically apply.
PATCHES=()

# Apply any patches if needed.
# Usage: src_prepare
src_prepare() {
  local stamp="${WORKDIR}/.stamp.patched"

  if [[ ! -e "${stamp}" ]]; then
    local patch
    for patch in "${PATCHES[@]}"; do
      patch -p1 -i "${patch}" || die
    done
    touch "${stamp}"
  fi
}

# Run any configure/setup steps.
src_configure() { :; }
# Run any compile steps.
src_compile() { :; }
# Run any install steps.
src_install() { :; }

# Kick off overall build for this package.
# Usage: build
build() {
  mkdir -p "${WORKDIR}" "${T}" || die

  pd "${WORKDIR}"
  src_unpack
  pd

  pd "${S}"
  banner "Preparing source in ${S}"
  src_prepare
  banner "Configuring in ${S}"
  src_configure
  banner "Compiling in ${S}"
  src_compile
  banner "Installing"
  src_install
  pd
}

# Set up basic PNaCl environment.
# Usage: pnacl_env
pnacl_env() {
  echo "Setting up PNaCl build env"

  # We only support PNaCl builds now.
  export NACL_ARCH=pnacl
  export NACL_SDK_ROOT="${OUTPUT}/naclsdk"
}

# Set up PNaCl environment via webports.
# Usage: webports_env
webports_env() {
  echo "Setting up webports build env"
  export WEB_PORTS="${OUTPUT}/webports"
  source "${WEB_PORTS}/build_tools/nacl-env.sh"

  export CC=${NACLCC}
  export CXX=${NACLCXX}
  export AR=${NACLAR}
  export RANLIB=${NACLRANLIB}
  export CHOST=${NACL_CROSS_PREFIX}
}

wasm_env() {
  echo "Setting up webassembly build env"
  source "${OUTPUT}/emsdk/emsdk_env.sh"

  export CC="emcc"
  export CXX="em++"
  export AR="emar"
  export RANLIB="emranlib"
  #export CHOST="em"
}

# Should be set by the script loading us.
# PN is the package name.
# PV is the package version.
if [[ -z "${PN}" || -z "${PV}" ]]; then
  die "Need to set PN and PV first"
fi

# The top output directory.  Everything lives under this.
if [[ -z "${OUTPUT}" ]]; then
  OUTPUT="${TOP_SRCDIR}/output"
fi
# Where archives are cached for fetching & unpacking.
DISTDIR="${OUTPUT}/distfiles"

# Common name for file/dir paths.
P="${PN}-${PV}"
# All package-specific builds under this directory.
WORKDIR="${OUTPUT}/build/${P}"
# Package-specific source directory with all the source.
S="${WORKDIR}/${P}"
# Package-specific temp directory.
T="${WORKDIR}/temp"

# Base path to our source mirror.
readonly SRC_URI_MIRROR="https://commondatastorage.googleapis.com/chromeos-localmirror/secureshell"

# Directory to put build-time tools.
BUILD_BINDIR="${OUTPUT}/bin"
mkdir -p "${BUILD_BINDIR}"
PATH="${BUILD_BINDIR}:${PATH}"

# Common make options based to emake.
JOBS=$(getconf _NPROCESSORS_ONLN || echo 2)
MAKEOPTS=( "-j${JOBS}" )

# Some tools like to scribble in $HOME.
export HOME="${OUTPUT}/home"
mkdir -p "${HOME}"

SYSROOT="${OUTPUT}/sysroot"
mkdir -p "${SYSROOT}/include" "${SYSROOT}/lib"
