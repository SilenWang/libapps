// Copyright 2019 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

export class Program {
  constructor(source) {
    this.source = source;
    this.instance = null;
  }

  async instantiate(imports) {
    const result = await WebAssembly.instantiateStreaming(
        fetch(this.source), imports,
    );
    this.instance = result.instance;
    return this.instance;
  }

  run() {
    return this.instance.exports._start();
  }
}
