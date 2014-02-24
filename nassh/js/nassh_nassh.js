// Copyright (c) 2013 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

/**
 * This is nassh as a lib.wam.fs.Executable.
 *
 * It's connected to the nassh filesystem in nassh_commands.js.
 */
nassh.Nassh = function(app, execMsg) {
  this.app = app;
  this.execMsg = execMsg;

  /**
   * The argv object to pass to the NaCl plugin.
   */
  this.argv = {};

  this.argv.arguments = [].concat(execMsg.arg.argv);
  this.argv.environment = this.execMsg.arg.env || {TERM: 'xterm-256color'};

  this.argv.terminalWidth = 80;
  this.argv.terminalHeight = 24;
  this.argv.writeWindow = 8 * 1024;

  this.execMsg.meta.onInput.addListener(this.onExecInput_.bind(this));
  this.execMsg.onClose.addListener(this.onExecClose_.bind(this));

  this.plugin_ = null;

  // Counters used to acknowledge writes from the plugin.
  this.stdoutAcknowledgeCount_ = 0;
  this.stderrAcknowledgeCount_ = 0;

  this.onInit = new lib.Event();

  var sequence = new lib.f.Sequence
  (this,
   [function fileSystem(cx) {
      nassh.getFileSystem(cx.next, cx.error);
    },

    function plugin(cx) { this.initPlugin_(cx.next) },

    function isatty(cx) {
      this.execMsg.reply('isatty', null, function(msg) {
          msg.parent.close();

          if (msg.name == 'ok') {
            this.argv.terminalHeight = msg.arg.rows;
            this.argv.terminalWidth = msg.arg.columns;
          }

          cx.next();
        }.bind(this));
    }
   ]);

  sequence.run(this.onInit, this.onInit);
};

/**
 * Invoked from nassh.Commands.on['nassh'].
 *
 * This is the entrypoint when invoked as an executable.
 */
nassh.Nassh.main = function(app, execMsg) {
  if (!(execMsg.arg instanceof Object)) {
    execMsg.closeError(lib.wam.error.INVALID_PARAM, 'arg: Expected object');
    return;
  }

  if (!(execMsg.arg.argv instanceof Array)) {
    execMsg.closeError(lib.wam.error.INVALID_PARAM, 'arg.argv: Expected array');
    return;
  }

  var session = new nassh.Nassh(app, execMsg);
  session.onInit.addListener(session.start.bind(session));
};

/**
 * Perform final cleanup when it's time to exit this nassh session.
 */
nassh.Nassh.prototype.exit = function(name, arg) {
  if (this.plugin_) {
    this.plugin_.parentNode.removeChild(this.plugin_);
    this.plugin_ = null;
  }

  if (this.execMsg.isOpen) {
    if (name) {
      this.execMsg.closeError(name, arg);
    } else {
      this.execMsg.closeOk(arg);
    }
  }
};

/**
 * Tell the NaCl plugin it's time to start.
 */
nassh.Nassh.prototype.start = function() {
  this.sendToPlugin_('startSession', [this.argv]);
};

nassh.Nassh.prototype.print = function(str) {
  this.execMsg.strout(str);
};

nassh.Nassh.prototype.println = function(str) {
  this.execMsg.strout(str + '\n');
};

nassh.Nassh.prototype.initPlugin_ = function(onComplete) {
  this.print(nassh.msg('PLUGIN_LOADING'));

  this.plugin_ = window.document.createElement('embed');
  this.plugin_.setAttribute('src', '../plugin/pnacl/ssh_client.nmf');
  this.plugin_.setAttribute('type', 'application/x-nacl');

  this.plugin_.addEventListener('load', function() {
      this.println(nassh.msg('PLUGIN_LOADING_COMPLETE'));
      onComplete();
    }.bind(this));

  this.plugin_.addEventListener('message', function(e) {
      var msg = JSON.parse(e.data);
      msg.argv = msg.arguments;

      if (msg.name in this.onPlugin_) {
        this.onPlugin_[msg.name].apply(this, msg.arguments);
      } else {
        console.log('Unknown message from plugin: ' + JSON.stringify(msg));
      }
    }.bind(this));

  this.plugin_.addEventListener('crash', function (e) {
    console.log('plugin crashed');
    this.exit(lib.wam.error.UNEXPECTED_ERROR, 'Plugin crashed.');
  }.bind(this));

  document.body.insertBefore(this.plugin_, document.body.firstChild);
};

/**
 * Send a message to the nassh plugin.
 *
 * @param {string} name The name of the message to send.
 * @param {Array} arguments The message arguments.
 */
nassh.Nassh.prototype.sendToPlugin_ = function(name, args) {
  var str = JSON.stringify({name: name, arguments: args});

  this.plugin_.postMessage(str);
};

/**
 * Called when our execMsg is closed.
 */
nassh.Nassh.prototype.onExecClose_ = function() {
  if (this.plugin_)
    this.exit(null, null);
};

/**
 * Hooked up to the onInput event of the message that started nassh.
 */
nassh.Nassh.prototype.onExecInput_ = function(msg) {
  if (msg.isFinalReply) {
    this.exit(null, null);
    return;
  }

  if (msg.name == 'ready') {
    // TODO(rgida) I don't this we ever expect to get this message.
    return;
  }

  if (msg.name == 'strin') {
    // The parent is sending us string input, we pass it to the plugin.
    this.sendToPlugin_('onRead', [0, btoa(msg.arg)]);
    return;
  }

  if (msg.name == 'tty-resize') {
    // The parent is telling us that the terminal size changed.
    this.argv.terminalWidth = msg.arg.columns;
    this.argv.terminalHeight = msg.arg.rows;
    this.sendToPlugin_('onResize',
                       [Number(msg.arg.columns), Number(msg.arg.rows)]);
    return;
  }

  console.warn('Unknown input: ' + msg.name + ': ' + JSON.stringify(msg.arg));
};

/**
 * Plugin message handlers.
 */
nassh.Nassh.prototype.onPlugin_ = {};

/**
 * Log a message from the plugin.
 */
nassh.Nassh.prototype.onPlugin_.printLog = function(str) {
  console.log('plugin log: ' + str);
};

/**
 * Plugin has exited.
 */
nassh.Nassh.prototype.onPlugin_.exit = function(code) {
  console.log('plugin exit: ' + code);
  this.sendToPlugin_('onExitAcknowledge', []);
  if (code == 0) {
    this.exit(null, null);
  } else {
    this.exit(lib.wam.error.UNEXPECTED_ERROR,
              'Plugin exited with nonzero status: ' + code);
  }
};

/**
 * Plugin wants to write some data to a file descriptor.
 *
 * This is only used for stdout/stderr.  It used to be used as a conduit to
 * the HTML5 filesystem, but now NaCl can get there directly.
 */
nassh.Nassh.prototype.onPlugin_.write = function(fd, data) {
  var self = this;

  if (fd != 1 && fd != 2) {
    console.warn('Attempt to write to unknown fd: ' + fd);
    return;
  }

  var string = atob(data);
  this.execMsg.strout(string, function(msg) {
      msg.parent.close();
      var ackCount = (fd == 1 ?
                      this.stdoutAcknowledgeCount_ += string.length :
                      this.stderrAcknowledgeCount_ += string.length);
      if (this.plugin_) {
        // After exit, the last ack comes after the plugin has been destroyed.
        self.sendToPlugin_('onWriteAcknowledge', [fd, ackCount]);
      }
    }.bind(this));
};

/**
 * Plugin wants to read from a file descriptor.
 *
 * This isn't necessary any more, though the NaCl plugin does seem to call it
 * a few times at startup with fd=0, size=1.  It can be safely ignored in
 * those cases.
 */
nassh.Nassh.prototype.onPlugin_.read = function(fd, size) {
  if (fd == 0 && size == 1)
    return;

  console.warn('Plugin send unexpected "read" message: ' + fd + ', ' + size);
};
