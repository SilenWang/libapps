# Copyright 2020 The Chromium OS Authors. All rights reserved.
# Use of this source code is governed by a BSD-style license that can be
# found in the LICENSE file.

.SUFFIXES:

GTEST_DIR ?= $(CURDIR)
OUTPUT ?= $(GTEST_DIR)

CXX ?= clang++
CPPFLAGS += -isystem $(GTEST_DIR)/include -I$(GTEST_DIR)

# We don't support or need exceptions.
CXXFLAGS += -fno-exceptions
CPPFLAGS += -DGTEST_HAS_EXCEPTIONS=0

GTEST_HEADERS = \
	$(GTEST_DIR)/include/gtest/*.h \
	$(GTEST_DIR)/include/gtest/internal/*.h
GTEST_SRCS = \
	$(GTEST_DIR)/src/*.cc \
	$(GTEST_DIR)/src/*.h \
	$(GTEST_HEADERS)

all: $(OUTPUT)/libgtest.a

%.a:
	$(AR) rc $@ $<

$(OUTPUT)/libgtest.a: $(OUTPUT)/gtest-all.o

$(OUTPUT)/gtest-all.o: $(GTEST_SRCS)
	$(CXX) $(CPPFLAGS) $(CXXFLAGS) -c $(GTEST_DIR)/src/gtest-all.cc -o $@

$(OUTPUT)/libgtest_main.a: $(OUTPUT)/gtest_main.o

$(OUTPUT)/gtest_main.o: $(GTEST_SRCS)
	$(CXX) $(CPPFLAGS) $(CXXFLAGS) -c $(GTEST_DIR)/src/gtest_main.cc -o $@

test: $(OUTPUT)/gtest.wasm

$(OUTPUT)/gtest.wasm: $(OUTPUT)/libgtest.a $(OUTPUT)/gtest_main.o
	$(CXX) $(CXXFLAGS) $^ -o $@

.PHONY: all test
