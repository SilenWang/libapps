#!/bin/bash
# Copyright 2019 The Chromium OS Authors. All rights reserved.
# Use of this source code is governed by a BSD-style license that can be
# found in the LICENSE file.

set -e
cd "$(dirname -- "$0")"

# Check test data.
for f in *.json.gz *.six.gz; do
  if [[ ! -e "${f%.gz}" ]]; then
    gunzip -k "${f}"
  fi
done
