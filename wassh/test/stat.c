// Copyright 2022 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

// Test fstatat(), which exercises WASI's path_filestat_get.

#include <sys/types.h>
#include <sys/stat.h>

#include <stdio.h>
#include <errno.h>
#include <stdlib.h>
#include <string.h>
#include <fcntl.h>
#include <unistd.h>

int ensure(int ret) {
  if (ret != -1) {
    return ret;
  }
  int e = errno;
  printf("ret=%d errno=%d (%s)\n", ret, e, strerror(e));
  exit(1);
}

// Doesn't work, fails with sys_proc_exit(71):
//int main(int argc, char *argv[]) {

int main() {
  // Fails with ret=-1 errno=76 (Capabilities insufficient)
  printf("mkdir\n");
  ensure(mkdir("mydir", 0755));

  // Also fails with ret=-1 errno=76 (Capabilities insufficient)
  printf("open dir\n");
  int dirfd = ensure(open("mydir", 0));
  printf("opened fd %d\n", dirfd);

  // Not enough preconditions to keep going.
  printf("creat file\n");
  int fd = ensure(creat("mydir/myfile", 0644));
  printf("created fd %d\n", fd);

  struct stat sb;
  ensure(fstatat(dirfd, "myfile", &sb, 0));
  // We really only meaningfully populate filetype in the JS code.
  printf("st_mode = 0%o\n", sb.st_mode);

  return 0;
}

/*
 * mkdir
 * open dir
 * opened fd 3
 * creat file
 * created fd 4
 * st_mode = 0100640
 */
