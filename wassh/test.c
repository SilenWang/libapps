// Copyright 2019 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

// Test code for the WASI browser layers.

#include <assert.h>
#include <errno.h>
#include <fcntl.h>
#include <sched.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <netinet/in.h>
#include <sys/random.h>
#include <sys/socket.h>
#include <sys/types.h>
#include <time.h>
#include <unistd.h>

#include <wasi/core.h>

#define ARRAY_SIZE(x) (sizeof(x) / sizeof(*(x)))

#define __WASI_SYSCALL_NAME(name) \
    __attribute__((__import_module__("wassh_experimental"), __import_name__(#name)))

__wasi_errno_t __wassh_test_func(
    int in,
    int* out
) __WASI_SYSCALL_NAME(test_func) __attribute__((__warn_unused_result__));

int test_func(int in, int* out) {
  __wasi_errno_t error = __wassh_test_func(in, out);
  if (error != 0) {
    errno = error;
    return -1;
  }
  return 0;
}

int main(int argc, char *argv[])
{
	setbuf(stdout, NULL);
	setbuf(stderr, NULL);

#if 0
#define S(x) printf("sizeof(" #x ") = %zu\n", sizeof(x))
#define O(s,m) printf("offsetof(" #s ", " #m ") = %zu\n", offsetof(s, m))
	{
		S(__wasi_fdstat_t);
		S(__wasi_rights_t);
		O(__wasi_fdstat_t, fs_filetype);
		O(__wasi_fdstat_t, fs_flags);
		O(__wasi_fdstat_t, fs_rights_base);
		O(__wasi_fdstat_t, fs_rights_inheriting);
		puts("");
	}
#undef O
#undef S
#endif

#if 1
	{
          const size_t buf_size = 10;
         
          char buf[buf_size] = {};
		printf("arc4random() = %#x\n", arc4random());
                arc4random_buf(buf, buf_size);
                for(int i=0; i < buf_size; i++){
                  printf("arc4random_buf[%d] = 0x%02x\n", i, buf[i] & 0xff);
                }
		puts("");
	}

#endif

        return 0;
}
