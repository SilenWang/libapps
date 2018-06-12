#!/bin/bash
# Copyright 2018 The Chromium OS Authors. All rights reserved.
# Use of this source code is governed by a BSD-style license that can be
# found in the LICENSE file.

set -e

cd "${KOKORO_ARTIFACTS_DIR}/git/libapps"

# Load and run image.
docker load --input "${KOKORO_GFILE_DIR}"/secure-shell-image.tar
docker run secure-shell

# Get output files.
CONTAINER_ID="$(docker ps -a --filter ancestor=secure-shell --quiet)"
docker cp -a "${CONTAINER_ID}":/output/hterm/plugin/ ./nassh/

# Finish nassh build process.
./nassh/bin/mkdeps.sh
./nassh/bin/mkzip.sh

# Promote extension and app dev zips.
find -type f -name "*V2*.zip" -delete
for f in ./nassh/dist/zip/SecureShell*.zip
do
  ./nassh/bin/promote.sh "${f}"
done

# Rapid chrome extension signing workflow requires the resources in folders.
# Unzip dist/zip/*.zips into dist/artifact.
ARTIFACT_PATH="./nassh/dist/artifacts"
mkdir "${ARTIFACT_PATH}"
find -type f -name "SecureShell*.zip" | while read fname; do
  DNAME="${fname%-*}"
  DNAME="${ARTIFACT_PATH}/${DNAME##*/}"
  unzip "${fname}" -d "${DNAME}"
done

# Create pkgdef file for Kokoro to use when creating Secure Shell MPM.
# NOTE: package_name MUST match Secure Shell's kokoro_build.pp package_name.
cd "${ARTIFACT_PATH}"
cat > secure_shell.pkgdef << EOF
pkgdef mpm = {
  package_name = "third_party/javascript/nassh/kokoro"

  source = [
    {source_dir = '.'}
  ]

}
EOF
