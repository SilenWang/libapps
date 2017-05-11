// Copyright 2018 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

/**
 * @fileoverview: This file manages the command line sftp client logic.  Not to
 *                be confused with the nasftp.client class which provides a
 *                JS API only.
 */

/**
 * The command line sftp client.
 *
 * @param {nassh.CommandInstance} commandInstance The command instance to bind.
 */
nasftp.cli = function(commandInstance) {
  // The nassh command instance we're bound to.
  this.commandInstance_ = commandInstance;

  // The user's terminal.
  // A local shortcut since we use it often in this class.
  this.io = this.commandInstance_.io;
  this.terminal = this.io.terminal_;

  // The nasftp.client object.
  // A local shortcut since we use it often in this class.
  this.client = this.commandInstance_.sftpClient;

  // The initial path for the sftp client.  The user can change at runtime via
  // the `cd` command.
  this.cwd = './';

  // The pending user line buffer.
  this.stdin_ = '';

  // The undisplayed user input.
  this.buffered_ = '';
  this.holdInput_ = false;

  // Used to manually break a connection.
  this.killCount_ = 0;

  // Command line history.
  this.history_ = [];
  this.historyPosition_ = -1;
  this.historyStash_ = '';

  // The color settings for this session.
  this.colorMap_ = Object.assign({}, nasftp.cli.colorMap_);

  // The prompt settings for this session.
  this.prompt_ = undefined;

  // Whether the user has interrupted long running commands.
  this.userInterrupted_ = false;

  // Bind user input functions.
  this.io.sendString = this.io.onVTKeystroke = this.onInput_.bind(this);

  // Set up keyboard shortcuts.
  this.terminal.keyboard.bindings.addBindings({
    'Ctrl-C': this.onCtrlCKey_.bind(this),
    'Ctrl-D': this.onCtrlDKey_.bind(this),
    'Ctrl-H': this.onBackspaceKey_.bind(this),
    'Ctrl-I': this.onTabKey_.bind(this),
    // Open the brower's downloads page.
    'Ctrl-J': hterm.Keyboard.KeyActions.PASS,
    'Ctrl-L': this.onCtrlLKey_.bind(this),
    'Ctrl-U': this.onCtrlUKey_.bind(this),
    'Ctrl-W': this.onCtrlWKey_.bind(this),
    'Ctrl-220': this.onCtrlBackslashKey_.bind(this),
    'Backspace': this.onBackspaceKey_.bind(this),
    'Delete': hterm.Keyboard.KeyActions.CANCEL,
    'Tab': this.onTabKey_.bind(this),
    'Up': this.onUpArrowKey_.bind(this),
    'Down': this.onDownArrowKey_.bind(this),
    'Left': hterm.Keyboard.KeyActions.CANCEL,
    'Right': hterm.Keyboard.KeyActions.CANCEL,
    'PgDown': hterm.Keyboard.KeyActions.CANCEL,
    'PgUp': hterm.Keyboard.KeyActions.CANCEL,
    'Home': hterm.Keyboard.KeyActions.CANCEL,
    'End': hterm.Keyboard.KeyActions.CANCEL,
  });

  // Now that we're ready, show the user the prompt.
  this.showPrompt_();
};

/**
 * Progress bar helper.
 *
 * @param {Object} terminal The terminal to display to.
 * @param {number=} max The highest byte count we expect.
 */
nasftp.cli.progressBar = function(terminal, max) {
  this.terminal_ = terminal;
  this.io_ = terminal.io;

  this.mode_ = max === undefined ? this.RANDOM : this.PROGRESS;

  this.startTime_ = performance.now();
  this.endTime_ = this.startTime_;

  if (this.mode_ == this.RANDOM) {
    // Unicode 6-dot block range.
    this.min_ = 0x2801;
    this.max_ = 0x283F;
    this.pos_ = this.min_;
  } else {
    this.min_ = 0;
    this.max_ = max;
    this.pos_ = 0
  }
};

nasftp.cli.progressBar.prototype.RANDOM = Symbol('Random');
nasftp.cli.progressBar.prototype.PROGRESS = Symbol('Progress bar');

/**
 * Display the next step in the progress bar.
 *
 * @param {number=} pos The new byte count.
 */
nasftp.cli.progressBar.prototype.update = function(pos) {
  if (this.mode_ == this.RANDOM) {
    this.io_.print(`${String.fromCodePoint(this.pos_)}\r`);
    // Pick a new random code point.
    this.pos_ =
        Math.floor(Math.random() * (this.max_ - this.min_ + 1)) + this.min_;
  } else {
    this.pos_ = pos;
    this.io_.print(`\r${pos} / ${this.max_} (${Math.round(pos / this.max_ * 100)}%)`);
  }
};

/**
 * Cleans up the progress bar output.
 *
 * @param {boolean=} summarize Whether to display a statistics summary.
 */
nasftp.cli.progressBar.prototype.finish = function(summarize=false) {
  this.endTime_ = performance.now();
  this.terminal_.eraseLine();
  this.terminal_.setCursorColumn(0);

  if (summarize) {
    this.summarize();
  }
};

/**
 * Display final transfer statistics.
 *
 * @param {number=} max The final byte count.
 */
nasftp.cli.progressBar.prototype.summarize = function(max) {
  if (max === undefined) {
    max = this.max_;
  }
  const delta = this.endTime_ - this.startTime_;
  const secs = Math.round(delta) / 1000;
  const kbs = Math.round(max / delta * 1000 / 1024);
  this.io_.println(`${max} bytes in ${secs} seconds (${kbs} KiB/s)`);
};

/**
 * Convert control characters to avoid the terminal interpreting them.
 *
 * Unicode provides a Control Pictures block for graphically displaying these.
 *
 * @param {string=} string The string to filter and display.
 */
nasftp.cli.prototype.rawprint_ = function(string = '') {
  const map = (ch) => {
    const cp = ch.codePointAt(0);
    return String.fromCodePoint(cp == 0x7f ? 0x2421 : cp + 0x2400);
  };
  this.io.print(string.replace(/[\x00-\x08\x0a-\x1f\x7f]/g, map));
};

/**
 * Like rawprint_, but includes a newline.
 *
 * @param {string} string The string to filter and display.
 */
nasftp.cli.prototype.rawprintln_ = function(string) {
  this.rawprint_(string);
  this.io.println('');
};

/**
 * Callback when user has sent us data.
 *
 * @param {string} ch The character to process.
 */
nasftp.cli.prototype.onInputChar_ = function(ch) {
  this.killCount_ = 0;

  switch (ch) {
    case '\n':
    case '\r': {
      this.io.println('');

      let data = this.stdin_.replace(/^\s*/, '');
      data = data.replace(/\s*$/, '');

      // The existing func isn't great, but it's better than nothing.
      const cmdline = nassh.CommandInstance.splitCommandLine(data);
      const args = cmdline.args;
      const cmd = args.shift();
      args.cmd = cmd;

      const handler = nasftp.cli.commands[cmd];
      if (handler) {
        this.holdInput_ = true;
        const showCrash = (e) => {
          this.showError_(`Unhandled internal error; please file a bug: ${e}`);
          const lines = e.stack.split(/[\r\n]/);
          lines.forEach((line) => this.rawprintln_(line));
        };

        try {
          handler.call(this, args)
            .catch((response) => {
              if (response instanceof nassh.sftp.StatusError) {
                switch (response.code) {
                  case nassh.sftp.packets.StatusCodes.EOF:
                    this.showError_(`${args.cmd}: end of file`);
                    return;
                  case nassh.sftp.packets.StatusCodes.NO_SUCH_FILE:
                    this.showError_(`${args.cmd}: path not found`);
                    return;
                  case nassh.sftp.packets.StatusCodes.PERMISSION_DENIED:
                    this.showError_(`${args.cmd}: permission denied`);
                    return;
                  default:
                    this.showError_(`${args.cmd}: ${response.message}`);
                    return;
                }
              } else if (response !== undefined) {
                showCrash(response);
              }
            })
            .then(() => this.commandFinished_());
        } catch (e) {
          showCrash(e);
          this.commandFinished_();
        }
      } else {
        // Don't warn when the user just hits enter w/out a command.
        if (cmd) {
          this.showError_(`${args.cmd}: unknown command`);
        }
        this.showPrompt_();
      }

      // Add non-empty entries into the history.
      if (this.stdin_.length) {
        this.history_.unshift(this.stdin_);
        if (this.history_.length > 100) {
          this.history_.length = 100;
        }
      }
      this.historyPosition_ = -1;

      this.stdin_ = '';
      break;
    }

    default:
      // Eat various unprintable chars.
      if (ch.codePointAt(0) >= 0x20) {
        this.stdin_ += ch;
        this.io.print(ch);
      }
      break;
  }
};

/**
 * Callback when user has sent us data.
 *
 * @param {string} string The string of characters to process.
 */
nasftp.cli.prototype.onInput_ = function(string) {
  string = lib.decodeUTF8(string);

  if (this.holdInput_) {
    this.buffered_ += string;
    return;
  }

  for (let i = 0; i < string.length; ++i) {
    this.onInputChar_(string[i]);
  }
};

/**
 * Called when a command finishes executing.
 */
nasftp.cli.prototype.commandFinished_ = function() {
  if (this.commandInstance_.exited_) {
    return;
  }

  this.userInterrupted_ = false;
  this.holdInput_ = false;
  this.onInput_(this.buffered_);
  this.buffered_ = '';
  this.showPrompt_();
};

/**
 * Callback for handling interrupt requests (Ctrl-C).
 *
 * @return {hterm.Keyboard.KeyActions}
 */
nasftp.cli.prototype.onCtrlCKey_ = function() {
  // If we're processing a command still, don't do anything.
  if (this.holdInput_) {
    this.userInterrupted_ = true;
    this.rawprintln_('^C');

    return hterm.Keyboard.KeyActions.CANCEL;
  }

  this.stdin_ = '';
  this.io.println('^C');
  this.showPrompt_();

  return hterm.Keyboard.KeyActions.CANCEL;
};

/**
 * Callback for handling end-of-input requests (Ctrl-D).
 *
 * @return {hterm.Keyboard.KeyActions}
 */
nasftp.cli.prototype.onCtrlDKey_ = function() {
  // If we're processing a command still, don't do anything.
  if (this.holdInput_) {
    return hterm.Keyboard.KeyActions.CANCEL;
  }

  if (this.stdin_ == '') {
    this.io.println('');
    nasftp.cli.commandQuit_.call(this, []);
  }

  return hterm.Keyboard.KeyActions.CANCEL;
};

/**
 * Callback for handling clear screen requests (Ctrl-L).
 *
 * @return {hterm.Keyboard.KeyActions}
 */
nasftp.cli.prototype.onCtrlLKey_ = function() {
  // If we're processing a command still, don't do anything.
  if (this.holdInput_) {
    return hterm.Keyboard.KeyActions.CANCEL;
  }

  this.terminal.clearHome();
  this.showPrompt_();
  this.io.print(this.stdin_);

  return hterm.Keyboard.KeyActions.CANCEL;
};

/**
 * Callback for handling clear line requests (Ctrl-U).
 *
 * @return {hterm.Keyboard.KeyActions}
 */
nasftp.cli.prototype.onCtrlUKey_ = function() {
  // If we're processing a command still, don't do anything.
  if (this.holdInput_) {
    return hterm.Keyboard.KeyActions.CANCEL;
  }

  this.stdin_ = '';
  this.terminal.eraseToLeft();
  this.terminal.setCursorColumn(0);
  this.showPrompt_();

  return hterm.Keyboard.KeyActions.CANCEL;
};

/**
 * Callback for handling delete word requests (Ctrl-W).
 *
 * @return {hterm.Keyboard.KeyActions}
 */
nasftp.cli.prototype.onCtrlWKey_ = function() {
  // If we're processing a command still, don't do anything.
  if (this.holdInput_) {
    return hterm.Keyboard.KeyActions.CANCEL;
  }

  // Delete the last word and any whitespace after it.
  // If there are no words left, eat all the whitespace.
  this.stdin_ = this.stdin_.replace(/(^\s+|[^\s]+)\s*$/, '');

  this.terminal.eraseToLeft();
  this.terminal.setCursorColumn(0);
  this.showPrompt_();
  this.io.print(this.stdin_);

  return hterm.Keyboard.KeyActions.CANCEL;
};

/**
 * Callback for handling quit requests (Ctrl-\).
 *
 * @return {hterm.Keyboard.KeyActions}
 */
nasftp.cli.prototype.onCtrlBackslashKey_ = function() {
  if (this.holdInput_) {
    if (++this.killCount_ > 2) {
      this.io.println('Force quit');
      nasftp.cli.commandQuit_.call(this, []);
    }
  }

  return hterm.Keyboard.KeyActions.CANCEL;
};

/**
 * Callback for handling backspace keys.
 *
 * @return {hterm.Keyboard.KeyActions}
 */
nasftp.cli.prototype.onBackspaceKey_ = function() {
  // If we're processing a command still, don't do anything.
  if (this.holdInput_) {
    return hterm.Keyboard.KeyActions.CANCEL;
  }

  if (this.stdin_.length) {
    this.stdin_ = this.stdin_.slice(0, -1);
    this.io.print('\b \b');
  }

  return hterm.Keyboard.KeyActions.CANCEL;
};

/**
 * Callback for handling autocomplete matches.
 *
 * @return {hterm.Keyboard.KeyActions}
 */
nasftp.cli.prototype.onTabKey_ = function() {
  // If we're processing a command still, don't do anything.
  if (this.holdInput_) {
    return hterm.Keyboard.KeyActions.CANCEL;
  }

  // Autocomplete.  We support the first word only currently.
  const ary = this.stdin_.split(/\s+/);
  if (ary.length != 1) {
    return hterm.Keyboard.KeyActions.CANCEL;
  }

  // See what matches are available.
  const matches = [];
  const usercmd = ary[0];
  for (const command in nasftp.cli.commands) {
    if (command.startsWith(usercmd)) {
      matches.push(command);
    }
  }

  // Process the matches.
  switch (matches.length) {
    case 0: {
      // No matches.
      this.terminal.ringBell();
      break;
    }
    case 1: {
      // Exactly one match -- complete it.
      const complete = `${matches[0].substr(usercmd.length)} `;
      this.io.print(complete);
      this.stdin_ += complete;
      break;
    }
    default: {
      // More than one match -- show them all.
      this.terminal.ringBell();
      this.io.println('');
      matches.forEach((complete) => {
        this.io.print(`${complete}   `);
      });
      this.io.println('');
      this.showPrompt_();
      this.io.print(this.stdin_);
      break;
    }
  }

  return hterm.Keyboard.KeyActions.CANCEL;
};

/**
 * Callback for moving back in command history.
 *
 * @return {hterm.Keyboard.KeyActions}
 */
nasftp.cli.prototype.onUpArrowKey_ = function() {
  // If we're processing a command still, don't do anything.
  if (this.holdInput_) {
    return hterm.Keyboard.KeyActions.CANCEL;
  }

  if (this.historyPosition_ + 1 >= this.history_.length) {
    // At the end of the history.
    return hterm.Keyboard.KeyActions.CANCEL;
  }

  this.historyPosition_++;

  if (this.historyPosition_ == 0) {
    this.historyStash_ = this.stdin_;
  }

  this.stdin_ = this.history_[this.historyPosition_];
  this.terminal.eraseToLeft();
  this.terminal.setCursorColumn(0);
  this.showPrompt_();
  this.rawprint_(this.stdin_);

  return hterm.Keyboard.KeyActions.CANCEL;
};

/**
 * Callback for moving forward in command history.
 *
 * @return {hterm.Keyboard.KeyActions}
 */
nasftp.cli.prototype.onDownArrowKey_ = function() {
  // If we're processing a command still, don't do anything.
  if (this.holdInput_) {
    return hterm.Keyboard.KeyActions.CANCEL;
  }

  if (this.historyPosition_ - 1 < -1) {
    // At the start of the history.
    return hterm.Keyboard.KeyActions.CANCEL;
  }

  this.historyPosition_--;

  if (this.historyPosition_ == -1) {
    this.stdin_ = this.historyStash_;
  } else {
    this.stdin_ = this.history_[this.historyPosition_];
  }

  this.terminal.eraseToLeft();
  this.terminal.setCursorColumn(0);
  this.showPrompt_();
  this.rawprint_(this.stdin_);

  return hterm.Keyboard.KeyActions.CANCEL;
};

/**
 * Color settings for the interface.
 */
nasftp.cli.colorMap_ = {
  'reset': '\x1b[0m',
  'prompt': '\x1b[30;1m',
  'error': '\x1b[31;1m',
  'warning': '\x1b[33;1m',
  // File types.
  'dir': '\x1b[34;1m',
  'sym': '\x1b[36;1m',
  'fifo': '\x1b[40;33m',
  'socket': '\x1b[35;1m',
  'char': '\x1b[40;33;1m',
  'block': '\x1b[40;33;1m',
};

/**
 * Helper to show the CLI prompt to the user.
 *
 * TODO: Allow customization.
 */
nasftp.cli.prototype.showPrompt_ = function() {
  let prompt = this.prompt_;
  if (prompt === undefined) {
    prompt = '%(prompt)nasftp%(reset) %(cwd) > ';
  } else if (this.prompt_ == '') {
    prompt =
        '\x1b[1m' +
        '\x1b[38:2:51:105:232mn' +
        '\x1b[38:2:213:15:37ma' +
        '\x1b[38:2:238:178:17ms' +
        '\x1b[38:2:51:105:232mf' +
        '\x1b[38:2:0:153:37mt' +
        '\x1b[38:2:213:15:37mp' +
        `%(reset) %(cwd) > `;
  }

  const vars = Object.assign({}, this.colorMap_, {
    'cwd': this.cwd,
  });

  this.io.print(lib.f.replaceVars(prompt, vars));
};

/**
 * Helper to show error messages to the user.
 *
 * @param {string} msg The message to show.
 */
nasftp.cli.prototype.showError_ = function(msg) {
  const colorMap = this.colorMap_;
  this.io.print(`${colorMap['error']}ERROR${colorMap['reset']}: `);
  this.rawprintln_(msg);
};

/**
 * Helper to show warning messages to the user.
 *
 * @param {string} msg The message to show.
 */
nasftp.cli.prototype.showWarning_ = function(msg) {
  const colorMap = this.colorMap_;
  this.io.print(`${colorMap['warning']}WARNING${colorMap['reset']}: `);
  this.rawprintln_(msg);
};

/**
 * Helper to parse user numbers.
 *
 * @param {string} cmd The command whose args we are parsing.
 * @param {string} argName The human readable name for the argument.
 * @param {string} argValue The argument from the user to parse.
 * @param {number=} defaultValue The default value.
 * @param {?number=} radix The radix to parse the argument.
 * @return {number|boolean} The parsed number, or false if the value is invalid.
 */
nasftp.cli.prototype.parseInt_ = function(
    cmd, argName, argValue, defaultValue = 0, radix = null) {
  if (argValue === undefined) {
    argValue = defaultValue;
  }

  const ret = parseInt(argValue, radix);
  if (!isFinite(ret)) {
    this.showError_(`${cmd}: ${argName}: invalid number: ${argValue}`);
    return false;
  }

  return ret;
};

/**
 * Create an absolute path that respects the user's cwd setting.
 *
 * @param {string} path The path (relative or absolute) to convert.
 * @return {string} The absolute path.
 */
nasftp.cli.prototype.makePath_ = function(path) {
  return path.startsWith('/') ? path : this.cwd + path;
};

/**
 * All the commands available to the user.
 */
nasftp.cli.commands = {};

/**
 * Helper to register a command.
 *
 * @param {!Array<!string>} commands The commands (and aliases) to register.
 * @param {number} minArgs The minimum number of arguments this command needs.
 * @param {number} maxArgs The maximum number of arguments this command accepts.
 * @param {string} usage Example command arguments.
 * @param {string} help Human readable description for the command.
 * @param {function(Array<string>)} callback The function to run the command.
 */
nasftp.cli.addCommand_ = function(
    commands, minArgs, maxArgs, usage, help, callback) {
  commands.forEach((command) => {
    const wrapper = function(args) {
      if (args.length < minArgs) {
        this.showError_(`${args.cmd}: not enough arguments`);
        return Promise.resolve();
      }

      if (maxArgs !== null && args.length > maxArgs) {
        this.showError_(`${args.cmd}: too many arguments`);
        return Promise.resolve();
      }

      return callback.call(this, args);
    };

    nasftp.cli.commands[command] = wrapper;
    wrapper.command = command;
    wrapper.usage = usage;
    wrapper.help = help;
  });
};

/**
 * User command to dump a file.
 *
 * @param {Array<string>} args The command arguments.
 * @return {Promise<void>}
 */
nasftp.cli.commandCat_ = function(args) {
  const path = args.shift();
  const offset = this.parseInt_(args.cmd, 'offset', args.shift());
  let length = this.parseInt_(args.cmd, 'length', args.shift(), -1);

  if (length === false || offset === false) {
    return Promise.resolve();
  }

  if (length < 0) {
    length = undefined;
  }

  // Keep track if we displayed something w/out a newline.
  let finalNewline = true;

  const handleChunk = (chunk) => {
    if (this.userInterrupted_) {
      return false;
    }

    let start = 0;

    while (start < chunk.length) {
      const pos = chunk.indexOf('\n', start);
      if (pos == -1) {
        // We've hit the end of the newlines.
        if (start < chunk.length) {
          finalNewline = false;
          this.rawprint_(lib.decodeUTF8(chunk.slice(start)));
        }
        return;
      }

      let dispPos = pos;
      // Strip off DOS line endings if they exist.
      if (chunk[dispPos - 1] == '\r') {
        dispPos -= 1;
      }
      finalNewline = true;
      this.rawprintln_(lib.decodeUTF8(chunk.slice(start, dispPos)));

      start = pos + 1;
    }
  };

  return this.client.readFile(this.makePath_(path), handleChunk,
                              {offset: offset, length: length})
    .then(() => {
      if (!finalNewline) {
        this.rawprintln_();
      }
    });
};
nasftp.cli.addCommand_(['cat'], 1, 3, '<path> [offset] [length]',
                       'Dump a file to the terminal',
                       nasftp.cli.commandCat_);

/**
 * User command to change the directory.
 *
 * @param {Array<string>} args The command arguments.
 * @return {Promise<void>}
 */
nasftp.cli.commandCd_ = function(args) {
  // Make sure the path ends in a slash to make logic simpler.
  const normalize = (path) => path.replace(/\/*$/, '') + '/';

  let cwd = args.shift();
  if (cwd === undefined) {
    cwd = '.';
  } else if (cwd == '~' || cwd.startsWith('~/')) {
    // We don't support ~user/ syntax since SFTPv3 offers no way of looking up
    // a user homedir based on username or uid.  Only the current user.
    cwd = `.${cwd.slice(1)}`;
  } else {
    cwd = this.makePath_(cwd);
  }

  return this.client.realPath(cwd)
    .then((entries) => {
      // There should be only one result, but who knows!
      if (entries.files.length == 1) {
        const cwd = normalize(entries.files[0].filename);
        return this.client.fileStatus(cwd)
          .then((attrs) => {
            // We could check attrs.isDirectory, but we already made sure the
            // path ends with a / which means the remote asserted it's a dir.
            this.cwd = cwd;
          });
      } else {
        this.showWarning_(`${args.cmd}: too many results to realpath!?`);
        entries.files.forEach((file) => this.showWarning_(` ${file.filename}`));
      }
    });
};
nasftp.cli.addCommand_(['cd', 'chdir'], 0, 1, '[path]',
                       'Change working directory',
                       nasftp.cli.commandCd_);

/**
 * User command to change path permissions.
 *
 * @param {Array<string>} args The command arguments.
 * @return {Promise<void>}
 */
nasftp.cli.commandChmod_ = function(args) {
  const mode = parseInt(args.shift(), 8);

  const attrs = {
    'flags': nassh.sftp.packets.FileXferAttrs.PERMISSIONS,
    'permissions': mode,
  };

  // Create a chain of promises by processing each path in serial.
  return args.reduce((chain, path) => chain.then(() => {
    return this.client.setFileStatus(this.makePath_(path), attrs);
  }), Promise.resolve());
};
nasftp.cli.addCommand_(['chmod'], 2, null, '<mode> <paths...>',
                       'Change permissions on paths',
                       nasftp.cli.commandChmod_);

/**
 * User command to change user/group ownership.
 *
 * @param {Array<string>} args The command arguments.
 * @return {Promise<void>}
 */
nasftp.cli.commandChown_ = function(args) {
  const account = this.parseInt_(args.cmd, 'account', args.shift());

  if (account === false) {
    return Promise.resolve();
  }

  // Create a chain of promises by processing each path in serial.
  return args.reduce((chain, path) => chain.then(() => {
    return this.client.fileStatus(this.makePath_(path))
      .then((attrs) => {
        const newAttrs = {
          'flags': nassh.sftp.packets.FileXferAttrs.UIDGID,
          'uid': attrs.uid,
          'gid': attrs.gid,
        };
        if (args.cmd == 'chown') {
          newAttrs.uid = account;
        } else {
          newAttrs.gid = account;
        }
        return this.client.setFileStatus(this.makePath_(path), newAttrs);
      });
  }), Promise.resolve());
};
nasftp.cli.addCommand_(['chgrp', 'chown'], 2, null, '<account> <paths...>',
                       'Change group/owner of paths',
                       nasftp.cli.commandChown_);

/**
 * User command to copy a file to the clipboard.
 *
 * @param {Array<string>} args The command arguments.
 * @return {Promise<void>}
 */
nasftp.cli.commandClip_ = function(args) {
  const path = args.shift();
  const offset = this.parseInt_(args.cmd, 'offset', args.shift());
  const length = this.parseInt_(args.cmd, 'length', args.shift(), 1024 * 1024);

  if (length === false || offset === false) {
    return Promise.resolve();
  }

  const spinner = new nasftp.cli.progressBar(this.terminal);
  spinner.update();

  const chunks = [];
  const handleChunk = (chunk) => {
    if (this.userInterrupted_) {
      return false;
    }

    spinner.update();
    chunks.push(chunk);
  };

  return this.client.readFile(this.makePath_(path), handleChunk,
                              {offset: offset, length: length})
    .then((stats) => {
      this.io.println(`Copying ${stats.bytesRead} bytes to the clipboard`);
      this.terminal.copyStringToClipboard(chunks.join(''));
    });
};
nasftp.cli.addCommand_(['clip', 'clipboard'], 1, 3, '<path> [offset] [length]',
                       'Copy a file to the clipboard (default: 1MiB at start)',
                       nasftp.cli.commandClip_);

/**
 * User command to toggle color support.
 *
 * @param {Array<string>} args The command arguments.
 * @return {Promise<void>}
 */
nasftp.cli.commandColor_ = function(args) {
  let newState;
  if (this.colorMap_['reset']) {
    newState = 'off';
    Object.keys(this.colorMap_).forEach((key) => this.colorMap_[key] = '');
  } else {
    newState = 'off';
    this.colorMap_ = Object.assign({}, nasftp.cli.colorMap_);
  }
  this.rawprintln_(`${args.cmd}: support is now ${newState}`);
  return Promise.resolve();
};
nasftp.cli.addCommand_(['color'], 0, 0, '',
                       'Toggle color usage',
                       nasftp.cli.commandColor_);

/**
 * User command to copy files.
 *
 * @param {Array<string>} args The command arguments.
 * @return {Promise<void>}
 */
nasftp.cli.commandCopy_ = function(args) {
  const src = this.makePath_(args.shift());
  const dst = this.makePath_(args.shift());

  if (this.client.protocolServerExtensions['copy-data'] === undefined) {
    this.showError_(`${args.cmd}: 'copy-data' extension unavailable`);
    return Promise.resolve();
  }

  // Make sure the source file exists.
  return this.client.fileStatus(src)
    .then((attrs) => {
      // Only copy regular files.
      if (attrs.isRegularFile !== true) {
        this.showError_(`${args.cmd}: cannot copy non-regular files`);
        return;
      }

      // Open the source file for reading.
      let readHandle;
      return this.client.openFile(src, nassh.sftp.packets.OpenFlags.READ)
        .then((handle) => {
          readHandle = handle;

          const flags = nassh.sftp.packets.OpenFlags.WRITE |
              nassh.sftp.packets.OpenFlags.CREAT |
              nassh.sftp.packets.OpenFlags.TRUNC;

          // Open the destination file for writing.
          let writeHandle;
          return this.client.openFile(dst, flags)
            .then((handle) => {
              writeHandle = handle;

              // Send the copy-data request.
              return this.client.copyData(readHandle, writeHandle);
            })
            .finally(() => {
              if (writeHandle !== undefined) {
                return this.client.closeFile(writeHandle);
              }
            });
        })
        .finally(() => {
          if (readHandle !== undefined) {
            return this.client.closeFile(readHandle);
          }
        });
    });
};
nasftp.cli.addCommand_(['cp', 'copy'], 2, 2, '<src> <dst>',
                       'Copy <src> to <dst>',
                       nasftp.cli.commandCopy_);

/**
 * User command to download files.
 *
 * Note: Large files will run into Chrome's data-uri limit which is 1MB - 2MB.
 *
 * @param {Array<string>} args The command arguments.
 * @return {Promise<void>}
 */
nasftp.cli.commandGet_ = function(args) {
  const doc = this.terminal.getDocument();
  const a = doc.createElement('a');

  const basename = (path) => {
    const ary = path.replace(/\/+$/, '').split('/');
    return ary[ary.length - 1];
  };

  const src = args.shift();
  const dst = args.length == 0 ? basename(src) : args.shift();
  a.download = dst;

  this.rawprint_(`Download file: ${src}`);
  if (src != dst) {
    this.rawprint_(` as ${dst}`);
  }
  this.rawprintln_();

  // Need to add to the DOM to process events properly.
  doc.body.appendChild(a);

  const spinner = new nasftp.cli.progressBar(this.terminal);
  spinner.update();

  const chunks = [];
  const handleChunk = (chunk) => {
    if (this.userInterrupted_) {
      return false;
    }

    spinner.update();
    chunks.push(lib.codec.stringToCodeUnitArray(chunk, Uint8Array));
  };

  return this.client.readFile(this.makePath_(src), handleChunk)
    .then((stats) => {
      spinner.finish();
      spinner.summarize(stats.bytesRead);

      // Create a base64 encoded URI.
      const blob = new Blob(chunks);
      a.href = URL.createObjectURL(blob);
      a.click();
      a.remove();
      URL.revokeObjectURL(a.href);
    });
};
nasftp.cli.addCommand_(['get'], 1, 2, '<remote name> [local name]',
                       'Download files',
                       nasftp.cli.commandGet_);

/**
 * User command to show all registered commands.
 *
 * @param {Array<string>} _args The command arguments.
 * @return {Promise<void>}
 */
nasftp.cli.commandHelp_ = function(_args) {
  const commands = nasftp.cli.commands;
  const lhs = (command) => `${command.command} ${command.usage}`;
  let pad = 0;

  for (const command in commands) {
    const obj = commands[command];
    pad = Math.max(pad, lhs(obj).length);
  }

  for (const command in commands) {
    const obj = commands[command];
    this.io.println(`${lhs(obj).padEnd(pad)}   ${obj.help}`);
  }

  return Promise.resolve();
};
nasftp.cli.addCommand_(['help', '?'], 0, 0, '',
                       'This help screen',
                       nasftp.cli.commandHelp_);

/**
 * User command to list information about files/directories.
 *
 * @param {Array<string>} args The command arguments.
 * @return {Promise<void>}
 */
nasftp.cli.commandList_ = function(args) {
  const opts = {
    all: false,
    long: false,
    one: false,
    reverse: false,
    sort: true,
    size: false,
    time: false,
  };

  while (args.length) {
    const arg = args[0];

    if (arg == '--') {
      args.shift();
      break;
    } else if (arg.startsWith('-')) {
      const flags = arg.substr(1);
      for (let f = 0; f < flags.length; ++f) {
        switch (flags[f]) {
          case '1':
            opts.one = true;
            opts.long = false;
            break;
          case 'a':
            opts.all = true;
            break;
          case 'l':
            opts.long = true;
            opts.one = false;
            break;
          case 'f':
            opts.sort = false;
            break;
          case 'r':
            opts.reverse = true;
            break;
          case 'S':
            opts.size = true;
            opts.sort = true;
            opts.time = false;
            break;
          case 't':
            opts.time = true;
            opts.sort = true;
            opts.size = false;
            break;
          default:
            this.showError_(`${args.cmd}: unknown flag ${flags[f]}`);
            return Promise.resolve();
        }
      }
      args.shift();
    } else {
      break;
    }
  }
  if (args.length > 1) {
    this.showError_(`${args.cmd}: too many arguments`);
    return Promise.resolve();
  }
  const path = args.length ? args[0] : '';

  let directoryHandle;
  const spinner = new nasftp.cli.progressBar(this.terminal);
  spinner.update();
  return this.client.openDirectory(this.makePath_(path))
    .then((handle) => {
      spinner.update();
      directoryHandle = handle;
      const entries = [];
      const nextRead = () => {
        return this.client.readDirectory(handle)
          .then((response) => {
            spinner.update();
            if (response instanceof nassh.sftp.packets.StatusPacket &&
                response.code == nassh.sftp.packets.StatusCodes.EOF) {
              return entries;
            }

            if (this.userInterrupted_) {
              return [];
            }

            for (let i = 0; i < response.fileCount; i++) {
              entries.push(response.files[i]);
            }

            return nextRead();
          });
      };
      return nextRead();
    })
    .then((entries) => {
      spinner.update();

      // Sort the entries based on the user settings.
      if (opts.sort) {
        const less = opts.reverse ? -1 : 1;
        const more = opts.reverse ? 1 : -1;
        let sort;
        if (opts.size) {
          sort = (a, b) => a.size < b.size ? less : more;
        } else if (opts.time) {
          sort = (a, b) => a.last_modified < b.last_modified ? less : more;
        } else {
          sort = (a, b) => a.filename > b.filename ? less : more;
        }
        entries.sort(sort);
      }

      // Display all the entries.
      if (opts.long || opts.one) {
        // One entry per line.
        entries.forEach((file) => {
          if (opts.all || !file.filename.startsWith('.')) {
            this.rawprintln_(opts.long ? file.long_filename : file.filename);
          }
        });
      } else {
        // Pack multiple entries per line.
        let minWidth = 10;
        entries.forEach((file) => {
          if (opts.all || !file.filename.startsWith('.')) {
            // We +1 for trailing / and another +1 for trailing space.
            minWidth = Math.max(minWidth, file.filename.length + 2);
          }
        });
        const perLine = Math.max(
            Math.floor(this.io.terminal_.screenSize.width / minWidth) - 1, 1);
        let cnt = 0;
        entries.forEach((file) => {
          let filename = file.filename;
          if (opts.all || !filename.startsWith('.')) {
            let color;
            if (file.isDirectory) {
              filename += '/';
              color = this.colorMap_['dir'];
            } else if (file.isLink) {
              color = this.colorMap_['sym'];
            } else if (file.isCharacterDevice) {
              color = this.colorMap_['char'];
            } else if (file.isBlockDevice) {
              color = this.colorMap_['block'];
            } else if (file.isFifo) {
              color = this.colorMap_['fifo'];
            } else if (file.isSocket) {
              color = this.colorMap_['socket'];
            }
            if (color) {
              this.io.print(color);
            }
            this.rawprint_(filename);
            if (color) {
              this.io.print(this.colorMap_['reset']);
            }
            this.rawprint_(' '.repeat(minWidth - filename.length));

            if (++cnt == perLine) {
              this.io.println('');
              cnt = 0;
            }
          }
        });
        if (cnt) {
          this.io.println('');
        }
      }
    })
    .finally(() => {
      if (directoryHandle !== undefined) {
        return this.client.closeFile(directoryHandle);
      }
    });
};
nasftp.cli.addCommand_(['dir', 'ls'], 0, null, '[-1aflrSt] [dir]',
                       'List directory details',
                       nasftp.cli.commandList_);

/**
 * User command to create directories.
 *
 * @param {Array<string>} args The command arguments.
 * @return {Promise<void>}
 */
nasftp.cli.commandMkdir_ = function(args) {
  // Create a chain of promises by processing each path in serial.
  return args.reduce((chain, path) => chain.then(() => {
    return this.client.makeDirectory(this.makePath_(path));
  }), Promise.resolve());
};
nasftp.cli.addCommand_(['mkdir'], 1, null, '<paths...>',
                       'Create a directory',
                       nasftp.cli.commandMkdir_);

/**
 * User command to rename paths.
 *
 * @param {Array<string>} args The command arguments.
 * @return {Promise<void>}
 */
nasftp.cli.commandMove_ = function(args) {
  const src = args.shift();
  const dst = args.shift();
  return this.client.renameFile(this.makePath_(src), this.makePath_(dst));
};
nasftp.cli.addCommand_(['mv', 'rename'], 2, 2, '<src> <dst>',
                       'Rename a file',
                       nasftp.cli.commandMove_);

/**
 * User command to control the prompt.
 *
 * @param {Array<string>} args The command arguments.
 * @return {Promise<void>}
 */
nasftp.cli.commandPrompt_ = function(args) {
  if (args.length) {
    this.prompt_ = args.shift();
  } else {
    if (this.prompt_ === undefined) {
      this.prompt_ = '';
    } else {
      this.prompt_ = undefined;
    }
  }
  return Promise.resolve();
};
nasftp.cli.addCommand_(['prompt'], 0, 1, '[prompt]',
                       'Set the prompt string',
                       nasftp.cli.commandPrompt_);

/**
 * User command to upload files.
 *
 * @param {Array<string>} args The command arguments.
 * @return {Promise<void>}
 */
nasftp.cli.commandPut_ = function(args) {
  const doc = this.terminal.getDocument();
  const input = doc.createElement('input');
  input.type = 'file';

  const dst = args.shift();
  input.multiple = dst === undefined;

  // Need to add to the DOM to process events properly.
  doc.body.appendChild(input);

  return new Promise((resolveAllFiles) => {
    // Detect user interrupts.  The WebAPI offers no way of detecting when the
    // user cancels the file selection dialog.  The best we can do is poll for
    // the user to interrupt things.
    let cancelPoller;
    const cancelCheck = () => {
      if (this.userInterrupted_) {
        resolveAllFiles();
      } else {
        cancelPoller = setTimeout(cancelCheck, 1000);
      }
    };
    cancelPoller = setTimeout(cancelCheck, 1000);

    // First promise waits for the user to select files to upload.
    input.addEventListener('change', () => {
      // Since the user has selected some files, we can stop polling.
      clearTimeout(cancelPoller);

      // Create a chain of promises by processing each path in serial.
      Object.values(input.files).reduce((chain, file) => chain.then(() => {
        // If the user specified a name, use it.
        const name = dst === undefined ? file.name : dst;

        this.rawprint_(`Uploading file: ${file.name}`);
        if (file.name != name) {
          this.rawprint_(` as ${name}`);
        }
        this.rawprintln_(` (${file.size} bytes)`);

        // Check for interrupt between each file upload.
        if (this.userInterrupted_) {
          resolveAllFiles();
          return;
        }

        const spinner = new nasftp.cli.progressBar(this.terminal, file.size);

        // Next promise waits for the browser to read this file.
        return new Promise((resolveOneFile) => {
          const reader = new lib.fs.FileReader();

          // The chunks that have been read in and are waiting for transmission.
          // The size here is a bit arbitrary -- we don't want it to be too big
          // for memory usage, but need to make sure the write process is never
          // starved.  Since local disk reads are usually significantly faster,
          // this seems to be OK.
          const queue = [];
          const queueSize = 10;

          // The read process that pushes new chunks onto the queue.
          const readProcess = () => new Promise((resolveProcess) => {
            let readOffset = 0;

            // Read the next chunk from the file and add it to the queue.
            const readChunk = () => {
              // We use chunk sizes that match the SFTP write chunk size to
              // avoid any further fragmentation.
              const chunk = file.slice(
                  readOffset, readOffset + this.client.writeChunkSize);
              if (chunk.size == 0) {
                return Promise.resolve(true);
              }

              // TODO: Use readAsArrayBuffer once the SFTP layers support them.
              return reader.readAsBinaryString(chunk).then((result) => {
                readOffset += result.length;
                queue.push(result);
                return false;
              })
              .catch(() => {
                this.showError_(`Reading ${file.name} failed: ${event}`);
                resolveProcess();
              });
            };

            // The main loop to manage filling the queue.
            const main = () => {
              //spinner.update();
              if (this.userInterrupted_) {
                resolveProcess();
                return;
              }

              // If the queue isn't full, read another chunk, then run again for
              // the next chunk.  If the queue is full, go to sleep for a short
              // time and hope the write process sent out a chunk.
              if (queue.length < queueSize) {
                readChunk().then((finished) => {
                  if (finished) {
                    resolveProcess();
                  } else {
                    main();
                  }
                });
              } else {
                // While 50msec is short for slower internet connections,
                // we need to balance faster LAN connections.
                setTimeout(main, 50);
              }
            };

            main();
          });

          // Signal to the write process when the read process is done.
          let readFinished = false;

          // The write process that reads new chunks off the head of the queue.
          const writeProcess = () => new Promise((resolveProcess) => {
            let writeOffset = 0;

            // Read the next chunk from the queue and send to the server.
            const writeChunk = (chunk, offset=0) => {
              if (offset >= chunk.length) {
                return Promise.resolve();
              }

              const slice = chunk.slice(
                  offset, offset + this.client.writeChunkSize);
              return this.client.writeChunk(openHandle, writeOffset, slice)
                .then(() => {
                  writeOffset += slice.length;
                  spinner.update(writeOffset);
                  return writeChunk(chunk, offset + slice.length);
                });
            };

            // The main loop to manage draining the queue.
            const main = () => {
              //spinner.update();
              if (this.userInterrupted_) {
                resolveProcess();
                return;
              }

              // If the queue has work, pop the first item off and send it, then
              // run again for the next chunk.  If the queue is empty and the
              // reading has finished, then we can halt too.  Otherwise sleep.
              if (queue.length) {
                return writeChunk(queue.shift()).then(main);
              } else if (readFinished) {
                resolveProcess();
              } else {
                // 10msec is short, but local disk reading should be faster than
                // network transfers, so when we reschedule, the queue shouldn't
                // still be empty.
                setTimeout(main, 10);
              }
            };

            main();
          });

          // Clobber whatever file might already exist.
          const flags = nassh.sftp.packets.OpenFlags.WRITE |
              nassh.sftp.packets.OpenFlags.CREAT |
              nassh.sftp.packets.OpenFlags.TRUNC;

          // Start by opening the remote path.
          let openHandle;
          return this.client.openFile(this.makePath_(name), flags)
            .then((handle) => {
              openHandle = handle;

              // Kick off the producer & consumer processes.
              return Promise.all([
                readProcess().then(() => {
                  readFinished = true;
                }),
                writeProcess(),
              ]);
            })
            .finally(() => {
              if (openHandle !== undefined) {
                this.client.closeFile(openHandle);
              }
            })
            .then(() => {
              resolveOneFile();
              spinner.finish(true);
            });
        });
      }), Promise.resolve()).then(resolveAllFiles);
    });

    // Trigger the file selection dialog.
    input.click();
  })
  .finally(() => doc.body.removeChild(input));
};
nasftp.cli.addCommand_(['put'], 0, 1, '[remote name]',
                       'Upload files',
                       nasftp.cli.commandPut_);

/**
 * User command to show the active working directory.
 *
 * @param {Array<string>} _args The command arguments.
 * @return {Promise<void>}
 */
nasftp.cli.commandPwd_ = function(_args) {
  this.io.println(`Remote working directory: ${this.cwd}`);
  return Promise.resolve();
};
nasftp.cli.addCommand_(['pwd'], 0, 0, '',
                       'Show current working directory',
                       nasftp.cli.commandPwd_);

/**
 * User command to quit the session.
 *
 * @param {Array<string>} _args The command arguments.
 * @return {Promise<void>}
 */
nasftp.cli.commandQuit_ = function(_args) {
  this.terminal.keyboard.bindings.clear();
  this.commandInstance_.exit(0);
  return Promise.resolve();
};
nasftp.cli.addCommand_(['bye', 'exit', 'quit'], 0, 0, '',
                       'Disconnect',
                       nasftp.cli.commandQuit_);

/**
 * User command to read a symlink.
 *
 * @param {Array<string>} args The command arguments.
 * @return {Promise<void>}
 */
nasftp.cli.commandReadlink_ = function(args) {
  // Create a chain of promises by processing each path in serial.
  return args.reduce((chain, path) => chain.then(() => {
    this.client.readLink(this.makePath_(path))
      .then((entries) => {
        // There should be only one result, but who knows!
        entries.files.forEach((file) => this.rawprintln_(file.filename));
      });
  }), Promise.resolve());
};
nasftp.cli.addCommand_(['readlink'], 1, null, '<paths...>',
                       'Read symlinks',
                       nasftp.cli.commandReadlink_);

/**
 * User command to resolve a path remotely.
 *
 * @param {Array<string>} args The command arguments.
 * @return {Promise<void>}
 */
nasftp.cli.commandRealpath_ = function(args) {
  // Create a chain of promises by processing each path in serial.
  return args.reduce((chain, path) => chain.then(() => {
    this.client.realPath(this.makePath_(path))
      .then((entries) => {
        // There should be only one result, but who knows!
        entries.files.forEach((file) => this.rawprintln_(file.filename));
      });
  }), Promise.resolve());
};
nasftp.cli.addCommand_(['realpath'], 1, null, '<paths...>',
                       'Canonicalize paths',
                       nasftp.cli.commandRealpath_);

/**
 * User command to remove files.
 *
 * @param {Array<string>} args The command arguments.
 * @return {Promise<void>}
 */
nasftp.cli.commandRemove_ = function(args) {
  // Create a chain of promises by processing each path in serial.
  return args.reduce((chain, path) => chain.then(() => {
    return this.client.removeFile(this.makePath_(path));
  }), Promise.resolve());
};
nasftp.cli.addCommand_(['rm'], 1, null, '<paths...>',
                       'Delete a file',
                       nasftp.cli.commandRemove_);

/**
 * User command to remove directories.
 *
 * @param {Array<string>} args The command arguments.
 * @return {Promise<void>}
 */
nasftp.cli.commandRmdir_ = function(args) {
  // Create a chain of promises by processing each path in serial.
  return args.reduce((chain, path) => chain.then(() => {
    return this.client.removeDirectory(this.makePath_(path));
  }), Promise.resolve());
};
nasftp.cli.addCommand_(['rmdir'], 1, null, '<paths...>',
                       'Delete an empty directory',
                       nasftp.cli.commandRmdir_);

/**
 * User command to show images.
 *
 * @param {Array<string>} args The command arguments.
 * @return {Promise<void>}
 */
nasftp.cli.commandShow_ = function(args) {
  // Create a chain of promises by processing each path in serial.
  const spinner = new nasftp.cli.progressBar(this.terminal);
  spinner.update();
  return args.reduce((chain, path) => chain.then(() => {
    const chunks = [];
    const handleChunk = (chunk) => {
      if (this.userInterrupted_) {
        return false;
      }

      spinner.update();
      chunks.push(chunk);
    };
    return this.client.readFile(this.makePath_(path), handleChunk)
      .then(() => {
        const contents = chunks.join('');
        this.terminal.displayImage({
          inline: true,
          name: path,
          uri: `data:application/octet-stream;base64,${btoa(contents)}`,
        });
      });
  }), Promise.resolve());
};
nasftp.cli.addCommand_(['show'], 1, null, '<paths...>',
                       'Show files inline',
                       nasftp.cli.commandShow_);

/**
 * User command to show path status/details.
 *
 * @param {Array<string>} args The command arguments.
 * @return {Promise<void>}
 */
nasftp.cli.commandStat_ = function(args) {
  const func = args.cmd == 'stat' ? 'fileStatus' : 'linkStatus';

  // Create a chain of promises by processing each path in serial.
  return args.reduce((chain, path) => chain.then(() => {
    return this.client[func](this.makePath_(path))
      .then((attrs) => {
        this.rawprintln_(`  File: ${path}`);
        this.rawprintln_(`  Size: ${attrs.size} bytes`);
        this.rawprintln_(`   UID: ${attrs.uid}`);
        this.rawprintln_(`   GID: ${attrs.gid}`);
        this.rawprintln_(
            `Access: 0${lib.f.zpad(attrs.permissions.toString(8), 7)} (` +
            `${nassh.sftp.packets.bitsToUnixModeLine(attrs.permissions)})`);
        this.rawprintln_(
            ` atime: ${attrs.last_accessed} (` +
            `${nassh.sftp.packets.epochToLocal(attrs.last_accessed)})`);
        this.rawprintln_(
            ` mtime: ${attrs.last_modified} (` +
            `${nassh.sftp.packets.epochToLocal(attrs.last_modified)})`);
        if (attrs.extensions) {
          this.rawprintln_('Extensions:');
          attrs.extensions.forEach(
              (ele) => this.rawprintln_(`  ${ele.type}: ${ele.data}`));
        }
      });
  }), Promise.resolve());
};
nasftp.cli.addCommand_(['stat', 'lstat'], 1, null, '<paths...>',
                       'Get file status',
                       nasftp.cli.commandStat_);

/**
 * User command to truncate files.
 *
 * @param {Array<string>} args The command arguments.
 * @return {Promise<void>}
 */
nasftp.cli.commandTruncate_ = function(args) {
  // Create a chain of promises by processing each path in serial.
  return args.reduce((chain, path) => chain.then(() => {
    // Clobber whatever file might already exist.
    const flags = nassh.sftp.packets.OpenFlags.CREAT |
        nassh.sftp.packets.OpenFlags.TRUNC;

    // Final promise series sends open(trunc)+close packets.
    return this.client.openFile(this.makePath_(path), flags)
      .then((handle) => this.client.closeFile(handle));
  }), Promise.resolve());
};
nasftp.cli.addCommand_(['truncate'], 1, null, '<paths...>',
                       'Truncate <paths> to 0 bytes',
                       nasftp.cli.commandTruncate_);

/**
 * User command to create symlinks.
 *
 * @param {Array<string>} args The command arguments.
 * @return {Promise<void>}
 */
nasftp.cli.commandSymlink_ = function(args) {
  const target = args.shift();
  const path = args.shift();

  return this.client.symLink(this.makePath_(target), this.makePath_(path));
};
nasftp.cli.addCommand_(['symlink'], 2, 2, '<target> <path>',
                       'Create a symlink at <path>',
                       nasftp.cli.commandSymlink_);

/**
 * User command to show the active SFTP version.
 *
 * @param {Array<string>} _args The command arguments.
 * @return {Promise<void>}
 */
nasftp.cli.commandVersion_ = function(_args) {
  this.io.println(`SFTP protocol version info:`);
  this.io.println(`  local: ${this.client.protocolClientVersion}`);
  this.io.println(`  server: ${this.client.protocolServerVersion}`);
  this.io.println(`  server extensions:`);

  const names = Object.keys(this.client.protocolServerExtensions).sort();
  names.forEach((name) => {
    const data = this.client.protocolServerExtensions[name];
    this.io.println(`    ${name} = ${data}`);
  });

  return Promise.resolve();
};
nasftp.cli.addCommand_(['version'], 0, 0, '',
                       'Show current protocol version',
                       nasftp.cli.commandVersion_);
