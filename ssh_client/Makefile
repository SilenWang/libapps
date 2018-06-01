# Copyright 2018 The Chromium OS Authors. All rights reserved.
# Use of this source code is governed by a BSD-style license that can be
# found in the LICENSE file.

SRC = $(CURDIR)
OUT = $(SRC)/output

.PHONY: all
all: ppapi
	$(MAKE) dist

.PHONY: debug
debug:
	$(MAKE) DEBUG=1 ppapi

.PHONY: depot_tools
depot_tools:
	$(SRC)/third_party/$@/build.sh

.PHONY: mandoc
mandoc:
	$(SRC)/third_party/$@/build.sh

.PHONY: naclsdk
naclsdk:
	$(SRC)/third_party/$@/build.sh

.PHONY: openssh
openssh: naclsdk webports
	$(SRC)/third_party/$@/build.sh

.PHONY: webports
webports: depot_tools naclsdk
	$(SRC)/third_party/$@/build.sh

.PHONY: ppapi
ppapi: openssh webports
	$(MAKE) -C src

.PHONY: dist
dist:
	cd $(OUT) && tar cf ssh-client.tar \
		`find plugin/ -type f | LC_ALL=C sort` \
		`find build/pnacl* -name '*.pexe' -o -name '*.dbg.nexe' | LC_ALL=C sort`

.PHONY: install
install:
	rsync -av $(OUT)/plugin/ $(SRC)/../nassh/plugin/
