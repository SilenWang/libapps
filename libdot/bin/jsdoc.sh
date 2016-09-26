#!/bin/bash
# Copyright 2016 The Chromium OS Authors. All rights reserved.
# Use of this source code is governed by a BSD-style license that can be
# found in the LICENSE file.

FLAGS_HELP="
usage: ./bin/jsdoc -- [jsdoc args]

Run jsdoc against local tree.

If jsdoc isn't available, it'll be installed via npm.

You should have a config file at doc/jsdoc_conf.json.

All args are sent to jsdoc.
"

LIBDOT_DIR="$(dirname -- "$0")/../../libdot"
source "${LIBDOT_DIR}/bin/common.sh"

FLAGS "$@" || exit $?
eval set -- "${FLAGS_ARGV}"

main() {
  set -e

  local npmbin jsdoc

  pushd "${LIBAPPS_DIR}" >/dev/null
  if ! npmbin=$(npm bin); then
    echo_err "could not find npm bin dir; do you need to install npm?"
    exit 1
  fi

  jsdoc="${npmbin}/jsdoc"
  if [[ ! -x "${jsdoc}" ]]; then
    echo "Installing jsdoc locally via npm."
    npm install jsdoc
  fi
  popd >/dev/null

  exec "${jsdoc}" -c doc/jsdoc_conf.json "$@"
}
main "$@"
