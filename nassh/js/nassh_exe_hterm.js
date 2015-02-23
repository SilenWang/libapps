// Copyright (c) 2015 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

nassh.exe.hterm = function(cx) {
  cx.ready();
  var win;
  if (nassh.v2) {
    throw new Error('TODO');
  } else {
    win = window.open('/html/hterm.html');
  }

  win.addEventListener('load', function() {
    var terminal = new hterm.Terminal(cx.arg['profile-name'] || 'default');
    terminal.onTerminalReady = function() {
      terminal.setCursorPosition(0, 0);
      terminal.setCursorVisible(true);
      terminal.installKeyboard();

      cx.fileSystem.createExecuteContext(cx.arg['command'] || '/exe/wash',
                                         cx.arg['arg'] || {}).then(
        function(spawncx) {
          spawncx.onStdOut.addListener(function(value) {
            terminal.io.writeUTF8(value.replace(/\n/g, '\r\n'));
          });

          spawncx.onStdErr.addListener(function(value) {
            terminal.io.writeUTF8(value.replace(/\n/g, '\r\n'));
          });

          terminal.io.onVTKeystroke = terminal.io.sendString =
              spawncx.stdin.bind(spawncx);

          terminal.io.onTerminalResize = function() {
            var tty = new axiom.fs.tty_state.TTYState();
            tty.isatty = true;
            tty.rows = terminal.io.rowCount;
            tty.columns = terminal.io.columnCount;
            spawncx.setTTY(tty);
          };

          terminal.io.onTerminalResize();
          spawncx.setEnv('@PATH', ['/exe/']);
          spawncx.execute();
        });

      return cx.closeOk();
    };

    terminal.decorate(win.document.querySelector('#terminal'));
  });

  return cx.ephemeralPromise;
};

nassh.exe.hterm.argSigil = '%';

nassh.exe.hterm.spawn = function(cx, pathSpec, arg) {
  return cx.jsfs.createExecuteContext(pathSpec, arg).then(
    function(cx2) {
      this.executeContext = cx2;
      this.executeContext.setEnvs(env);
      this.executeContext.onClose.addListener(this.onExecuteClose_, this);
      this.executeContext.onStdOut.addListener(this.onStdOut_, this);
      this.executeContext.onStdErr.addListener(this.onStdOut_, this);
      this.executeContext.onTTYRequest.addListener(this.onTTYRequest_, this);
      this.executeContext.setTTY({
        rows: this.hterm_.io.rowCount,
        columns: this.hterm_.io.columnCount
      });

      this.executeContext.onReady.addListener(function() {
        console.log('TerminalView: execute ready');
      });

      this.executeContext.onClose.addListener(function(reason, value) {
        console.log('TerminalView: execute closed: ' + reason, value);
        this.hterm_.uninstallKeyboard();
      }.bind(this));

      this.executeContext.execute();
    }.bind(this));
}
