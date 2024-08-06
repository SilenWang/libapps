# Copyright 2024 The ChromiumOS Authors
# Use of this source code is governed by a BSD-style license that can be
# found in the LICENSE file.

.SUFFIXES:

SRCDIR := $(CURDIR)
OUTPUT ?= $(SRCDIR)/out

AR ?= ar
CXX ?= clang++
CXXFLAGS ?= -Ofast
CXXFLAGS += -g
CPPFLAGS += \
	-I$(SRCDIR)/include

CXX_SOURCES := \
	json_reader.cpp \
	json_value.cpp \
	json_writer.cpp
OBJECTS := $(CXX_SOURCES:%.cpp=$(OUTPUT)/%.o)

vpath %.cpp $(SRCDIR)/src/lib_json

all: $(OUTPUT)/libjsoncpp.a

$(OUTPUT)/%.o: %.cpp
	$(CXX) $(CXXFLAGS) $(CPPFLAGS) -c $< -o $@

$(OUTPUT)/libjsoncpp.a: $(OBJECTS)
	$(AR) rcv $@ $^

.PHONY: all
