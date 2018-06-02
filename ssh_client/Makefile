# Copyright 2018 The Chromium OS Authors. All rights reserved.
# Use of this source code is governed by a BSD-style license that can be
# found in the LICENSE file.

SRC = $(CURDIR)
OUT = $(SRC)/output

SSH_VERS = 7.5 7.6 7.7

.PHONY: all
all: ppapi $(SSH_VERS:%=ppapi-%)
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
openssh: naclsdk webports mandoc
	$(SRC)/third_party/$@/build.sh
.PHONY: $(SSH_VERS:%=openssh-%)
$(SSH_VERS:%=openssh-%): naclsdk webports
	$(SRC)/third_party/$@/build.sh

.PHONY: webports
webports: depot_tools naclsdk
	$(SRC)/third_party/$@/build.sh

.PHONY: ppapi
ppapi: openssh webports
	$(MAKE) -C src
# Can't use PHONY targets with % wildcard targets.
#.PHONY: $(SSH_VERS:%=ppapi-%)
ppapi-%: ppapi openssh-%
	$(MAKE) -C src SSH_VER=$(@:ppapi-%=%)

.PHONY: dist
dist:
	cd $(OUT) && tar cf ssh-client.tar \
		`find plugin/ -type f | LC_ALL=C sort` \
		`find build/pnacl* -name '*.pexe' -o -name '*.dbg.nexe' | LC_ALL=C sort`

.PHONY: install
install:
	rsync -av $(OUT)/plugin/ $(SRC)/../nassh/plugin/
