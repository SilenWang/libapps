// Copyright 2020 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

#ifndef WASSH_STDLIB_H
#define WASSH_STDLIB_H

#include_next <stdlib.h>

#include <sys/cdefs.h>

__BEGIN_DECLS

#define mkstemp(name) -1

__END_DECLS

#endif
