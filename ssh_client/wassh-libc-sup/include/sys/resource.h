// Copyright 2022 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

#ifndef WASSH_SYS_TIMES_H
#define WASSH_SYS_TIMES_H

// wasi-sdk provides basic times support currently.
#define _WASI_EMULATED_PROCESS_CLOCKS

#include_next <sys/resource.h>

#endif
