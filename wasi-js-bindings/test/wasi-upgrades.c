// Copyright 2021 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

// Baseline tests for WASI upgrades.

#include <assert.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <unistd.h>

// Check getcwd func.
static void test_getcwd(void) {
  char buf[1024];

  assert(getcwd(buf, sizeof(buf)) == buf);
  assert(strcmp(buf, "/") == 0);
}

int main(int argc, char *argv[]) {
  test_getcwd();
}
