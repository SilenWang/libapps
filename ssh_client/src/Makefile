# Copyright (c) 2012 The Chromium OS Authors. All rights reserved.
# Use of this source code is governed by a BSD-style license that can be
# found in the LICENSE file.

ifeq ($(DEBUG),1)
RELEASE = Debug
else
RELEASE = Release
endif

TOPDIR = $(CURDIR)/..
OUTPUT ?= $(TOPDIR)/output
BUILD_NAME = pnacl
WORKDIR = $(OUTPUT)/build/$(BUILD_NAME)/$(RELEASE)
EXEDIR = $(WORKDIR)
D = $(OUTPUT)/plugin/$(BUILD_NAME)

SSH_VER =
ifneq ($(SSH_VER),)
D := $(D)-openssh-$(SSH_VER)
EXEDIR := $(EXEDIR)/$(SSH_VER)
endif

$(shell mkdir -p $(WORKDIR) $(EXEDIR) $(D))
NACL_SDK_ROOT ?= $(OUTPUT)/naclsdk

PROJECT := ssh_client
CXX_SOURCES := \
	dev_null.cc \
	dev_random.cc \
	file_system.cc \
	js_file.cc \
	pepper_file.cc \
	syscalls.cc \
	ssh_plugin.cc \
	tcp_server_socket.cc \
	tcp_socket.cc \
	udp_socket.cc

CXX_HEADERS := \
	dev_null.h \
	dev_random.h \
	file_interfaces.h \
	file_system.h \
	js_file.h \
	pepper_file.h \
	proxy_stream.h \
	pthread_helpers.h \
	ssh_plugin.h \
	tcp_server_socket.h \
	tcp_socket.h \
	udp_socket.h

# Project Build flags
ifeq ($(DEBUG),1)
CXXFLAGS ?= -O0 -g
CPPFLAGS += -DDEBUG
else
CXXFLAGS ?= -O2 -g
CPPFLAGS += -DNDEBUG
endif
WARNINGS = -Wno-long-long -Wall -Wswitch-enum -Werror

PNACL_CPPFLAGS = $(CPPFLAGS) \
	-pthread \
	-I$(TOPDIR)/include \
	-I$(NACL_SDK_ROOT)/include \
	-I$(NACL_SDK_ROOT)/le32-nacl/include \
	-I$(PNACL_TC_ROOT)/le32-nacl/usr/include/glibc-compat
PNACL_LDLIBS = \
	-lppapi_cpp -lppapi -lcrypto -lppapi_cpp_private -lnacl_io \
	-lz -ljsoncpp
PNACL_LDFLAGS = $(LDFLAGS) \
	-L$(OUTPUT)/openssh/$(SSH_VER) \
	-L$(NACL_SDK_ROOT)/lib/pnacl/Release
PNACL_CXXFLAGS = $(CXXFLAGS) -std=gnu++0x $(WARNINGS)

OSNAME := $(shell python $(NACL_SDK_ROOT)/tools/getos.py)
PNACL_TC_ROOT := $(NACL_SDK_ROOT)/toolchain/$(OSNAME)_pnacl
PNACL_CXX := $(PNACL_TC_ROOT)/bin/pnacl-clang++
PNACL_CC := $(PNACL_TC_ROOT)/bin/pnacl-clang
PNACL_AR := $(PNACL_TC_ROOT)/bin/pnacl-ar
PNACL_STRIP := $(PNACL_TC_ROOT)/bin/pnacl-strip
PNACL_FINALIZE := $(PNACL_TC_ROOT)/bin/pnacl-finalize
PNACL_TRANSLATE := $(PNACL_TC_ROOT)/bin/pnacl-translate
# --pnacl-disable-abi-check/--allow-llvm-bitcode-input were added to workaround
# https://code.google.com/p/nativeclient/issues/detail?id=3714
PNACL_TRANSLATE_FLAGS=-fdata-sections -ffunction-sections --gc-sections \
        --allow-llvm-bitcode-input
PNACL_LDFLAGS += --pnacl-disable-abi-check

# Declare the ALL target first, to make the 'all' target the default build.
.PHONY: all
all: all_newlib
.PHONY: debug
debug:
	$(MAKE) DEBUG=1 all

newlib_pexe = $(PROJECT)_nl.pexe
newlib_x86_32 = $(PROJECT)_nl_x86_32.nexe
newlib_x86_64 = $(PROJECT)_nl_x86_64.nexe
newlib_arm = $(PROJECT)_nl_arm.nexe
all_newlib: \
	$(D)/$(newlib_x86_32) \
	$(D)/$(newlib_x86_64) \
	$(D)/$(newlib_arm) \
	$(D)/ssh_client.nmf
$(D)/ssh_client.nmf: $(TOPDIR)/ssh_client.nmf
	cp $< $@
$(D)/%: $(EXEDIR)/%
	cp $< $@
newlib_pexe: $(EXEDIR)/$(newlib_pexe)
newlib_x86_32: $(EXEDIR)/$(newlib_x86_32)
newlib_x86_64: $(EXEDIR)/$(newlib_x86_64)
newlib_arm: $(EXEDIR)/$(newlib_arm)

# Define PNaCl compile and link rules for C++ sources
POBJS := $(patsubst %.cc,$(WORKDIR)/%_p.o,$(CXX_SOURCES))
$(POBJS): $(WORKDIR)/%_p.o : $(CURDIR)/%.cc
	$(PNACL_CXX) -o $@ -c $< $(PNACL_CXXFLAGS) $(PNACL_CPPFLAGS)

$(EXEDIR)/$(newlib_pexe): $(POBJS)
	$(PNACL_CXX) $(PNACL_CXXFLAGS) $(PNACL_LDFLAGS) \
		-o $@ $^ -lopenssh -lssh -lopenbsd-compat -lglibc-compat \
		$(PNACL_LDLIBS)

$(EXEDIR)/$(PROJECT)_nl_arm.dbg.nexe: $(EXEDIR)/$(newlib_pexe)
	$(PNACL_TRANSLATE) $(PNACL_TRANSLATE_FLAGS) -o $@ $< -arch arm

$(EXEDIR)/$(PROJECT)_nl_x86_32.dbg.nexe: $(EXEDIR)/$(newlib_pexe)
	$(PNACL_TRANSLATE) $(PNACL_TRANSLATE_FLAGS) -o $@ $< -arch i686

$(EXEDIR)/$(PROJECT)_nl_x86_64.dbg.nexe: $(EXEDIR)/$(newlib_pexe)
	$(PNACL_TRANSLATE) $(PNACL_TRANSLATE_FLAGS) -o $@ $< -arch x86-64

%.nexe: %.dbg.nexe
	$(PNACL_STRIP) $^ -o $@

%.pexe: %.dbg.pexe
	$(PNACL_FINALIZE) $^ -o $@

.PHONY: clean
clean:
	rm -rf $(WORKDIR)
