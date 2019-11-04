// Copyright 2019 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

import {WasshWasiWorker, WasiUnstable} from './wassh_wasi_runtime.js'
import {SyscallHandler} from './syscall_handler.js'

window.onload = async function() {
  const term = document.getElementById('terminal');

  let handler = new SyscallHandler();

  let consoleEvent = function(e) {
    const type = e.data.type;
    if(type === "console_event"){
      term.innerText += e.data.message;
    } else if(type === "syscall"){
      handler.inbound(e);
    } else {
      console.log("ERROR: Received unhandled message from worker : " + e);
    }
  }

  let w = new Worker('./wassh_wasi_runtime.js', {type:'module'});
  w.addEventListener("message", consoleEvent, false);
  w.postMessage({type:'run', prog_path:'./test.wasm', lock_sab:handler.sab});
};
