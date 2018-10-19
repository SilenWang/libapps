# Copyright (c) 2012 The Native Client Authors. All rights reserved.
# Use of this source code is governed by a BSD-style license that can be
# found in the LICENSE file.

CFLAGS += -Wno-implicit-function-declaration
CPPFLAGS += -Werror -Wno-unused-value -pthread
OUT := out
SOURCES := \
  src/dirfd.c \
  src/in6_addr.c \
  src/inet_addr.c \
  src/inet_pton.c \
  src/ns_name.c \
  src/ns_netint.c \
  src/ns_samedomain.c \
  src/res_comp.c \
  src/res_data.c \
  src/res_debug.c \
  src/res_init.c \
  src/res_libc.c \
  src/res_mkquery.c \
  src/res_query.c \
  src/res_send.c \

OBJS := $(patsubst src/%.c,$(OUT)/%.o,$(SOURCES))

LIB = $(OUT)/libglibc-compat.a
CPPFLAGS += -Iinclude -Isrc -D_LIBC

all: $(LIB)

$(OUT)/%.o : src/%.c
	@mkdir -p $(OUT)
	$(CC) -o $@ -c $< $(CFLAGS) $(CPPFLAGS)

$(OUT)/libglibc-compat.a: $(OBJS)
	$(AR) rcs $@ $^

clean:
	rm -rf $(OUT)

.PHONY: clean all
