// Copyright 2018 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

/**
 * @fileoverview: This file manages the command line sftp client logic.  Not to
 *                be confused with the nassh.sftp.Client class which provides a
 *                JS API only.
 */

/**
 * The command line sftp client.
 *
 * @param {nassh.CommandInstance} commandInstance
 */
nassh.sftp.cli = function(commandInstance) {
  // The nassh command instance we're bound to.
  this.commandInstance_ = commandInstance;

  // The user's terminal.
  // A local shortcut since we use it often in this class.
  this.io = this.commandInstance_.io;
  this.terminal = this.io.terminal_;

  // The nassh.sftp.Client object.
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

  // Command line history.
  this.history_ = [];
  this.historyPosition_ = -1;
  this.historyStash_ = '';

  // Bind user input functions.
  this.io.sendString = this.io.onVTKeystroke = this.onInput_.bind(this);

  // Set up keyboard shortcuts.
  this.terminal.keyboard.bindings.addBindings({
    'Ctrl-C': this.onCtrlCKey_.bind(this),
    'Ctrl-D': this.onCtrlDKey_.bind(this),
    'Ctrl-H': this.onBackspaceKey_.bind(this),
    'Ctrl-I': this.onTabKey_.bind(this),
    'Ctrl-L': this.onCtrlLKey_.bind(this),
    'Ctrl-U': this.onCtrlUKey_.bind(this),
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
 * Convert control characters to avoid the terminal interpreting them.
 *
 * Unicode provides a Control Pictures block for graphically displaying these.
 *
 * @param {string} string The string to filter and display.
 */
nassh.sftp.cli.prototype.rawprint_ = function(string) {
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
nassh.sftp.cli.prototype.rawprintln_ = function(string) {
  this.rawprint_(string);
  this.io.println('');
};

/**
 * Callback when user has sent us data.
 *
 * @param {string} ch The character to process.
 */
nassh.sftp.cli.prototype.onInputChar_ = function(ch) {
  if (this.holdInput_) {
    this.buffered_ += ch;
    return;
  }

  switch (ch) {
    case '\n':
    case '\r': {
      this.io.println('');

      let data = this.stdin_.replace(/^\s*/, '');
      data = data.replace(/\s*$/, '');

      const args = data.split(/\s+/);
      const cmd = args.shift();
      args.cmd = cmd;

      const handler = nassh.sftp.cli.commands[cmd];
      if (handler) {
        this.holdInput_ = true;
        handler.call(this, args)
          .catch((response) => {
            if (response instanceof nassh.sftp.StatusError) {
              switch (response.code) {
                case nassh.sftp.packets.StatusCodes.NO_SUCH_FILE:
                  this.showError_(`${args.cmd}: file not found`);
                  return;
                case nassh.sftp.packets.StatusCodes.PERMISSION_DENIED:
                  this.showError_(`${args.cmd}: permission denied`);
                  return;
              }
            } // else
              this.showError_(`${response.name}: ${response.message}`);
          })
          .then(() => this.commandFinished_());
      } else {
        // Don't warn when the user just hits enter w/out a command.
        if (cmd.length) {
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
nassh.sftp.cli.prototype.onInput_ = function(string) {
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
nassh.sftp.cli.prototype.commandFinished_ = function() {
  if (this.commandInstance_.exited_) {
    return;
  }

  this.holdInput_ = false;
  this.onInput_(this.buffered_);
  this.buffered_ = '';
  this.showPrompt_();
};

/**
 * Callback for handling interrupt requests (Ctrl-C).
 */
nassh.sftp.cli.prototype.onCtrlCKey_ = function() {
  // If we're processing a command still, don't do anything.
  if (this.holdInput_) {
    return hterm.Keyboard.KeyActions.CANCEL;
  }

  this.stdin_ = '';
  this.io.println('^C');
  this.showPrompt_();

  return hterm.Keyboard.KeyActions.CANCEL;
};

/**
 * Callback for handling end-of-input requests (Ctrl-D).
 */
nassh.sftp.cli.prototype.onCtrlDKey_ = function() {
  // If we're processing a command still, don't do anything.
  if (this.holdInput_) {
    return hterm.Keyboard.KeyActions.CANCEL;
  }

  if (this.stdin_ == '') {
    this.io.println('');
    nassh.sftp.cli.commands['quit'].call(this, []);
  }

  return hterm.Keyboard.KeyActions.CANCEL;
};

/**
 * Callback for handling clear screen requests (Ctrl-L).
 */
nassh.sftp.cli.prototype.onCtrlLKey_ = function() {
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
 */
nassh.sftp.cli.prototype.onCtrlUKey_ = function() {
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
 * Callback for handling backspace keys.
 */
nassh.sftp.cli.prototype.onBackspaceKey_ = function() {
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
 */
nassh.sftp.cli.prototype.onTabKey_ = function() {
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
  for (const command in nassh.sftp.cli.commands) {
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
 */
nassh.sftp.cli.prototype.onUpArrowKey_ = function() {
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
 */
nassh.sftp.cli.prototype.onDownArrowKey_ = function() {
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
nassh.sftp.cli.colorMap_ = {
  'reset': '\x1b[0m',
  'prompt': '\x1b[34;1m',
  'error': '\x1b[31;1m',
  'warning': '\x1b[33;1m',
};

/**
 * Helper to show the CLI prompt to the user.
 *
 * TODO: Allow customization.
 */
nassh.sftp.cli.prototype.showPrompt_ = function() {
  const colorMap = nassh.sftp.cli.colorMap_;
  if (true) {
    this.io.print(`${colorMap['prompt']}nasftp`);
  } else {
    this.io.print(
        '\x1b[1m' +
        '\x1b[38:2:51:105:232mn' +
        '\x1b[38:2:213:15:37ma' +
        '\x1b[38:2:238:178:17ms' +
        '\x1b[38:2:51:105:232mf' +
        '\x1b[38:2:0:153:37mt' +
        '\x1b[38:2:213:15:37mp'
    );
  }
  this.io.print(`${colorMap['reset']} ${this.cwd} > `);
};

/**
 * Helper to show error messages to the user.
 *
 * @param {string} msg The message to show.
 */
nassh.sftp.cli.prototype.showError_ = function(msg) {
  const colorMap = nassh.sftp.cli.colorMap_;
  this.io.print(`${colorMap['error']}ERROR${colorMap['reset']}: `);
  this.rawprintln_(msg);
};

/**
 * Helper to show warning messages to the user.
 *
 * @param {string} msg The message to show.
 */
nassh.sftp.cli.prototype.showWarning_ = function(msg) {
  const colorMap = nassh.sftp.cli.colorMap_;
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
nassh.sftp.cli.prototype.parseInt_ = function(cmd, argName, argValue,
                                              defaultValue = 0, radix = null) {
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
nassh.sftp.cli.prototype.makePath_ = function(path) {
  return path.startsWith('/') ? path : this.cwd + path;
};

/**
 * All the commands available to the user.
 */
nassh.sftp.cli.commands = {};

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
nassh.sftp.cli.addCommand_ = function(commands, minArgs, maxArgs, usage, help,
                                      callback) {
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

    nassh.sftp.cli.commands[command] = wrapper;
    wrapper.command = command;
    wrapper.usage = usage;
    wrapper.help = help;
  });
};

/**
 * User command to dump a file.
 */
nassh.sftp.cli.addCommand_(['cat'], 1, 3, '<path> [size] [offset]',
                           'Dump a file (default: 4k at start)', function(args) {
  const path = args.shift();
  const size = this.parseInt_(args.cmd, 'size', args.shift(), 4096);
  const offset = this.parseInt_(args.cmd, 'offset', args.shift(), 0);

  if (size === false || offset === false)
    return Promise.resolve();

  return this.client.openFile(this.makePath_(path),
                              nassh.sftp.packets.OpenFlags.READ)
    .then((handle) => {
      return this.client.readFile(handle, offset, size)
        .then((data) => {
          let lines = data.split(/[\r\n]/);
          // Since the split will create a trailing empty string for the last
          // newline, strip it off here.
          if (lines[lines.length - 1].length == 0) {
            lines.pop();
          }
          lines.forEach((line) => this.rawprintln_(line));
        })
        .then(() => this.client.closeFile(handle));
    });
});

/**
 * User command to change the directory.
 */
nassh.sftp.cli.addCommand_(['cd'], 0, 1, '[path]',
                           'Change working directory', function(args) {
  // Make sure the path ends in a slash to make logic simpler.
  const normalize = (path) => path.replace(/\/*$/, '') + '/'; /**/

  let cwd = args.shift();
  if (cwd === undefined) {
    cwd = '.';
  } else if (cwd == '~') {
    cwd = '.';
  } else {
    cwd = this.makePath_(cwd);
  }

  return this.client.realPath(cwd)
    .then((entries) => {
      // There should be only one result, but who knows!
      if (entries.files.length == 1) {
        this.cwd = normalize(entries.files[0].filename);
      } else {
        this.showWarning_(`${args.cmd}: too many results to realpath!?`);
        entries.files.forEach((file) => this.showWarning_(` ${file.filename}`));
      }
    });
});

/**
 * User command to change user/group ownership.
 */
nassh.sftp.cli.addCommand_(['chgrp', 'chown'], 2, null, '<account> <paths...>',
                           'Change group/owner of paths', function(args) {
  const acctName = parseInt(args.shift());

  // Create a chain of promises by processing each path in serial.
  return args.reduce((chain, path) => {
    return this.client.fileStatus(this.makePath_(path))
      .then((attrs) => {
        const new_attrs = {
          'flags': nassh.sftp.packets.FileXferAttrs.UIDGID,
          'uid': attrs.uid,
          'gid': attrs.gid,
        };
        if (args.cmd == 'chown') {
          new_attrs.uid = acctName;
        } else {
          new_attrs.gid = acctName;
        }
        return this.client.setFileStatus(this.makePath_(path), new_attrs);
      });
  }, Promise.resolve());
});

/**
 * User command to change path permissions.
 */
nassh.sftp.cli.addCommand_(['chmod'], 2, null, '<mode> <paths...>',
                           'Change permissions on paths', function(args) {
  const mode = parseInt(args.shift(), 8);

  const attrs = {
    'flags': nassh.sftp.packets.FileXferAttrs.PERMISSIONS,
    'permissions': mode,
  };

  // Create a chain of promises by processing each path in serial.
  return args.reduce((chain, path) => {
    return this.client.setFileStatus(this.makePath_(path), attrs);
  }, Promise.resolve());
});

/**
 * User command to copy a file to the clipboard.
 */
nassh.sftp.cli.addCommand_(['clip', 'clipboard'], 1, 3, '<path> [size] [offset]',
                           'Copy a file to the clipboard (default: 100k at start)',
                           function(args) {
  const path = args.shift();
  const size = this.parseInt_(args.cmd, 'size', args.shift(), 100 * 1024);
  const offset = this.parseInt_(args.cmd, 'offset', args.shift(), 0);

  if (size === false || offset === false)
    return Promise.resolve();

  let contents = '';
  return this.client.openFile(this.makePath_(path),
                              nassh.sftp.packets.OpenFlags.READ)
    .then((handle) => {
      return this.client.readFile(handle, offset, size)
        .then((data) => contents += data)
        .then(() => this.client.closeFile(handle));
    })
    .then(() => {
      // Note: This length is in UTF-16 codepoints which might be a bit
      // confusing for some files.  But it's not worth the effort of converting
      // just for a slightly more accurate display.
      this.io.println(`Copying ${contents.length} characters to the clipboard`);
      this.terminal.copyStringToClipboard(contents);
    });
});

/**
 * User command to quit the session.
 */
nassh.sftp.cli.addCommand_(['bye', 'exit', 'quit'], 0, 0, '',
                           'Disconnect', function(args) {
  this.commandInstance_.exit(0);
  return Promise.resolve();
});

/**
 * User command to show all registered commands.
 */
nassh.sftp.cli.addCommand_(['help', '?'], 0, 0, '',
                           'This help screen', function(args) {
  const commands = nassh.sftp.cli.commands;
  const lhs = (command) => `${command.command} ${command.usage}`;
  let pad = 0;

  for (let command in commands) {
    const obj = commands[command];
    pad = Math.max(pad, lhs(obj).length);
  }

  for (let command in commands) {
    const obj = commands[command];
    this.io.println(`${lhs(obj).padEnd(pad)}   ${obj.help}`);
  }

  return Promise.resolve();
});

/**
 * User command to list information about files/directories.
 */
nassh.sftp.cli.addCommand_(['ls'], 0, null, '[-1aflrSt] [path]',
                           'List path details', function(args) {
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
  return this.client.openDirectory(this.makePath_(path))
    .then((handle) => {
      directoryHandle = handle;
      let entries = [];
      function nextRead() {
        return this.client.readDirectory(handle)
          .then((response) => {
            if (response instanceof nassh.sftp.packets.StatusPacket &&
                response.code == nassh.sftp.packets.StatusCodes.EOF) {
              return entries;
            }
            for (let i = 0; i < response.fileCount; i++) {
              entries.push(response.files[i]);
            }
            return nextRead.call(this);
          });
      }
      return nextRead.call(this);
    })
    .then((entries) => {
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
            minWidth = Math.max(minWidth, file.filename.length + 1);
          }
        });
        const perLine = Math.max(Math.floor(this.io.terminal_.screenSize.width / minWidth) - 1, 1);
        let cnt = 0;
        entries.forEach((file) => {
          if (opts.all || !file.filename.startsWith('.')) {
            this.rawprint_(file.filename + ' '.repeat(minWidth - file.filename.length));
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
    .catch((response) => {
      if (directoryHandle !== undefined) {
        this.client.closeFile(directoryHandle);
      }
      throw response;
    })
    .then(() => {
      if (directoryHandle !== undefined) {
        this.client.closeFile(directoryHandle);
      }
    });
});

/**
 * User command to create directories.
 */
nassh.sftp.cli.addCommand_(['mkdir'], 1, null, '<paths...>',
                           'Create a directory', function(args) {
  // Create a chain of promises by processing each path in serial.
  return args.reduce((chain, path) => {
    return this.client.makeDirectory(this.makePath_(path));
  }, Promise.resolve());
});

/**
 * User command to rename paths.
 */
nassh.sftp.cli.addCommand_(['mv', 'rename'], 2, 2, '<src> <dst>',
                           'Rename a file', function(args) {
  const src = args.shift();
  const dst = args.shift();
  return this.client.renameFile(this.makePath_(src), this.makePath_(dst));
});

/**
 * User command to upload files.
 */
nassh.sftp.cli.addCommand_(['put'], 0, 1, '[remote name]',
                           'Upload files', function(args) {
  const doc = this.terminal.getDocument();
  const input = doc.createElement('input');
  input.type = 'file';

  const dst = args.shift();
  input.multiple = (dst === undefined);

  // Need to add to the DOM to process events properly.
  doc.body.appendChild(input);

  return new Promise((resolve) => {
    // First promise waits for the user to select files to upload.
    input.addEventListener('change', () => {
      // Create a chain of promises by processing each path in serial.
      Object.values(input.files).reduce((chain, file) => {
        // If the user specified a name, use it.
        const name = (dst === undefined) ? file.name : dst;

        this.rawprint_(`Uploading file: ${file.name}`);
        if (file.name != name) {
          this.rawprint_(` as ${name}`);
        }
        this.rawprintln_(` (${file.size} bytes)`);

        // Next promise waits for the browser to read this file.
        return new Promise((resolve) => {
          const reader = new FileReader();
          reader.onload = (e) => {
            // Clobber whatever file might already exist.
            const flags = nassh.sftp.packets.OpenFlags.WRITE |
                nassh.sftp.packets.OpenFlags.CREAT |
                nassh.sftp.packets.OpenFlags.TRUNC;

            // Final promise series sends open+write+close packets.
            this.client.openFile(this.makePath_(name), flags)
              .then((handle) => {
                return this.client.writeFile(handle, 0, reader.result)
                  .then(() => this.client.closeFile(handle));
              }).then(resolve);
          };

          // Trigger the file loading.
          reader.readAsBinaryString(file);
        });
      }, Promise.resolve()).then(resolve);
    });

    // Trigger the file selection dialog.
    input.click();
  })
  .then(() => doc.body.removeChild(input));
});

/**
 * User command to show the active working directory.
 */
nassh.sftp.cli.addCommand_(['pwd'], 0, 0, '',
                           'Show current working directory', function(args) {
  this.io.println(`Remote working directory: ${this.cwd}`);
  return Promise.resolve();
});

/**
 * User command to read a symlink.
 */
nassh.sftp.cli.addCommand_(['readlink'], 1, null, '<paths...>',
                           'Read symlinks', function(args) {
  // Create a chain of promises by processing each path in serial.
  return args.reduce((chain, path) => {
    return this.client.readLink(this.makePath_(path))
      .then((entries) => {
        // There should be only one result, but who knows!
        entries.files.forEach((file) => this.rawprintln_(file.filename));
      });
  }, Promise.resolve());
});

/**
 * User command to resolve a path remotely.
 */
nassh.sftp.cli.addCommand_(['realpath'], 1, null, '<paths...>',
                           'Canonicalize paths', function(args) {
  // Create a chain of promises by processing each path in serial.
  return args.reduce((chain, path) => {
    return this.client.realPath(this.makePath_(path))
      .then((entries) => {
        // There should be only one result, but who knows!
        entries.files.forEach((file) => this.rawprintln_(file.filename));
      });
  }, Promise.resolve());
});

/**
 * User command to remove files.
 */
nassh.sftp.cli.addCommand_(['rm'], 1, null, '<paths...>',
                           'Delete a file', function(args) {
  // Create a chain of promises by processing each path in serial.
  return args.reduce((chain, path) => {
    return this.client.removeFile(this.makePath_(path));
  }, Promise.resolve());
});

/**
 * User command to remove directories.
 */
nassh.sftp.cli.addCommand_(['rmdir'], 1, null, '<paths...>',
                           'Delete an empty directory', function(args) {
  // Create a chain of promises by processing each path in serial.
  return args.reduce((chain, path) => {
    return this.client.removeDirectory(this.makePath_(path));
  }, Promise.resolve());
});

/**
 * User command to show path status/details.
 */
nassh.sftp.cli.addCommand_(['stat', 'lstat'], 1, null, '<paths...>',
                           'Get file status', function(args) {
  const func = (args.cmd == 'stat' ? 'fileStatus' : 'linkStatus');

  // Create a chain of promises by processing each path in serial.
  return args.reduce((chain, path) => {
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
  }, Promise.resolve());
});

/**
 * User command to truncate files.
 */
nassh.sftp.cli.addCommand_(['truncate'], 1, null, '<paths...>',
                            'Truncate <paths> to 0 bytes', function(args) {
  // Create a chain of promises by processing each path in serial.
  return args.reduce((chain, path) => {
    // Clobber whatever file might already exist.
    const flags = nassh.sftp.packets.OpenFlags.CREAT |
        nassh.sftp.packets.OpenFlags.TRUNC;

    // Final promise series sends open(trunc)+close packets.
    return this.client.openFile(this.makePath_(path), flags)
      .then((handle) => this.client.closeFile(handle));
  }, Promise.resolve());
});

/**
 * User command to create symlinks.
 */
nassh.sftp.cli.addCommand_(['symlink'], 2, 2, '<target> <path>',
                            'Create a symlink at <path>', function(args) {
  const target = args.shift();
  const path = args.shift();

  return this.client.symLink(this.makePath_(target), this.makePath_(path));
});

/**
 * User command to show the active SFTP version.
 */
nassh.sftp.cli.addCommand_(['version'], 0, 0, '',
                           'Show current protocol version', function() {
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
});
