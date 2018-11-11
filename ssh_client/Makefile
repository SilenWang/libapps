# Copyright 2018 The Chromium OS Authors. All rights reserved.
# Use of this source code is governed by a BSD-style license that can be
# found in the LICENSE file.

SRC = $(CURDIR)
OUT = $(SRC)/output

SSH_VERS = 7.8 7.9

OPENSSH_PACKAGES = $(SSH_VERS:%=openssh-%)

THIRD_PARTY_PACKAGES = \
	$(OPENSSH_PACKAGES) \
	glibc-compat \
	ldns \
	mandoc \
	naclsdk \
	openssl \
	zlib \

.PHONY: all
all: ppapi $(SSH_VERS:%=ppapi-%)
	$(MAKE) dist

.PHONY: debug
debug:
	$(MAKE) DEBUG=1 all

.PHONY: $(THIRD_PARTY_PACKAGES)
$(THIRD_PARTY_PACKAGES):
	$(SRC)/third_party/$@/build

.PHONY: openssh
openssh: $(OPENSSH_PACKAGES)
$(OPENSSH_PACKAGES): glibc-compat ldns mandoc naclsdk openssl zlib
glibc-compat ldns openssl zlib: naclsdk

.PHONY: ppapi
ppapi: openssh
	$(MAKE) -C src
# Can't use PHONY targets with % wildcard targets.
#.PHONY: $(SSH_VERS:%=ppapi-%)
ppapi-%: ppapi openssh-%
	$(MAKE) -C src SSH_VER=$(@:ppapi-%=%)

# Create a tarball for release purposes.
.PHONY: dist
dist:
	cd $(OUT) && tar cf - \
		`find plugin/ -type f | LC_ALL=C sort` \
		`find build/pnacl* -name '*.pexe' -o -name '*.dbg.nexe' | LC_ALL=C sort` \
		| xz -T0 -9 >ssh-client.tar.xz

# Copy the compiled plugin to the local nassh build.
.PHONY: install
install:
	rsync -av $(OUT)/plugin/ $(SRC)/../nassh/plugin/
