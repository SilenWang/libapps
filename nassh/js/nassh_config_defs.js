// Copyright (c) 2012 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

nassh.configDefCategories = {};
nassh.configDefCategories.Keyboard = 'Keyboard';
nassh.configDefCategories.Appearance = 'Appearance';
nassh.configDefCategories.CopyPaste = 'CopyPaste';
nassh.configDefCategories.Sounds = 'Sounds';
nassh.configDefCategories.Scrolling = 'Scrolling';
nassh.configDefCategories.Encoding = 'Encoding';
nassh.configDefCategories.Miscellaneous = 'Miscellaneous';

/**
 * List of categories, ordered by display order (top to bottom)
 */
nassh.categoryDefs = [
  { id: nassh.configDefCategories.Appearance,
    text: 'Appearance (fonts, colors, images)'},
  { id: nassh.configDefCategories.CopyPaste,
    text: 'Copy & Paste'},
  { id: nassh.configDefCategories.Encoding,
    text: 'Encoding'},
  { id: nassh.configDefCategories.Keyboard,
    text: 'Keyboard'},
  { id: nassh.configDefCategories.Scrolling,
    text: 'Scrolling'},
  { id: nassh.configDefCategories.Sounds,
    text: 'Sounds'},
  { id: nassh.configDefCategories.Miscellaneous,
    text: 'Misc.'}
];

/**
 * Definition of hterm configuration options.
 * * The key is the configuation name
 * * The value is an array containing 4 values:
 *   * The category
 *   * The default value.
 *   * The data type.
 *   * The human readable description of the option.
 */
nassh.configDefs = {
  'alt-backspace-is-meta-backspace':
  [nassh.configDefCategories.Keyboard, false, 'bool',
   'If set, undoes the Chrome OS Alt-Backspace->DEL remap, so that ' +
   'alt-backspace indeed is alt-backspace.'],

  'alt-is-meta':
  [nassh.configDefCategories.Keyboard, false, 'bool',
   'Set whether the alt key acts as a meta key or as a distinct alt key.'],

  'alt-sends-what':
  [nassh.configDefCategories.Keyboard, 'escape', ['escape', '8-bit', 'browser-key'],
   'Controls how the alt key is handled.\n' +
   '\n' +
   '  escape....... Send an ESC prefix.\n' +
   '  8-bit........ Add 128 to the unshifted character as in xterm.\n' +
   '  browser-key.. Wait for the keypress event and see what the browser \n' +
   '                says.  (This won\'t work well on platforms where the \n' +
   '                browser performs a default action for some alt sequences.)'
  ],

  'audible-bell-sound':
  [nassh.configDefCategories.Sounds, 'x-resource:ding', 'url',
   'URL of the terminal bell sound.  Empty string for no audible bell.'],

  'desktop-notification-bell':
  [nassh.configDefCategories.Sounds, false, 'bool',
   'If true, terminal bells in the background will create a Web ' +
   'Notification. http://www.w3.org/TR/notifications/\n' +
   '\n'+
   'Displaying notifications requires permission from the user. When this ' +
   'option is set to true, hterm will attempt to ask the user for permission ' +
   'if necessary. Note browsers may not show this permission request if it ' +
   'did not originate from a user action.\n' +
   '\n' +
   'Chrome extensions with the "notifications" permission have permission to ' +
   'display notifications.'],

  'background-color':
  [nassh.configDefCategories.Appearance, 'rgb(16, 16, 16)', 'color',
   'The background color for text with no other color attributes.'],

  'background-image':
  [nassh.configDefCategories.Appearance, '', 'string',
   'CSS value of the background image.  Empty string for no image.\n' +
   '\n' +
   'For example:\n' +
   'url(https://www.google.com/earth/images/hubble_crab_neb-lg.jpg)\n' +
   'linear-gradient(to bottom, blue, red)'],

  'background-size':
  [nassh.configDefCategories.Appearance, '', 'string',
   'CSS value of the background image size.'],

  'background-position':
  [nassh.configDefCategories.Appearance, '', 'string',
   'CSS value of the background image position.\n' +
   '\n' +
   'For example:\n' +
   '10% 10%\n' +
   'center'],

  'backspace-sends-backspace':
  [nassh.configDefCategories.Keyboard, false, 'bool',
   'If true, the backspace should send BS (\'\\x08\', aka ^H).  Otherwise ' +
   'the backspace key should send \'\\x7f\'.'],

  'cursor-blink':
  [nassh.configDefCategories.Appearance, false, 'bool',
   'Whether or not to blink the cursor by default.'],

  'cursor-blink-cycle':
  [nassh.configDefCategories.Appearance, [1000, 500], 'value',
   'The cursor blink rate in milliseconds.\n' +
   '\n' +
   'A two element array, the first of which is how long the cursor should be ' +
   'on, second is how long it should be off.'],

  'cursor-color':
  [nassh.configDefCategories.Appearance, 'rgba(255, 0, 0, 0.5)', 'color',
   'The color of the visible cursor.'],

  'color-palette-overrides':
  [nassh.configDefCategories.Appearance, null, 'value',
   'Override colors in the default palette.\n' +
   '\n' +
   'This can be specified as an array or an object.  If specified as an ' +
   'object it is assumed to be a sparse array, where each property ' +
   'is a numeric index into the color palette.\n' +
   '\n' +
   'Values can be specified as almost any css color value.  This ' +
   'includes #RGB, #RRGGBB, rgb(...), rgba(...), and any color names ' +
   'that are also part of the stock X11 rgb.txt file.\n' +
   '\n' +
   'You can use \'null\' to specify that the default value should be not ' +
   'be changed.  This is useful for skipping a small number of indicies ' +
   'when the value is specified as an array.'],

  'copy-on-select':
  [nassh.configDefCategories.CopyPaste, true, 'bool',
   'Automatically copy mouse selection to the clipboard.'],

  'use-default-window-copy':
  [nassh.configDefCategories.CopyPaste, false, 'bool',
   'Whether to use the default window copy behaviour'],

  'clear-selection-after-copy':
  [nassh.configDefCategories.CopyPaste, true, 'bool',
   'Whether to clear the selection after copying.'],

  'ctrl-plus-minus-zero-zoom':
  [nassh.configDefCategories.Keyboard, true, 'bool',
   'If true, Ctrl-Plus/Minus/Zero controls zoom. ' +
   'If false, Ctrl-Shift-Plus/Minus/Zero controls zoom, Ctrl-Minus sends ^_, ' +
   'Ctrl-Plus/Zero do nothing.'],

  'ctrl-c-copy':
  [nassh.configDefCategories.Keyboard, false, 'bool',
   'Ctrl+C copies if true, send ^C to host if false.  Ctrl+Shift+C sends ^C ' +
   'to host if true, copies if false.'],

  'ctrl-v-paste':
  [nassh.configDefCategories.Keyboard, false, 'bool',
   'Ctrl+V pastes if true, send ^V to host if false.  Ctrl+Shift+V sends ^V ' +
   'to host if true, pastes if false.'],

  'east-asian-ambiguous-as-two-column':
  [nassh.configDefCategories.Keyboard, false, 'bool',
   'Set whether East Asian Ambiguous characters have two column width.'],

  'enable-8-bit-control':
  [nassh.configDefCategories.Keyboard, false, 'bool',
   'True to enable 8-bit control characters, false to ignore them.'],

  'enable-bold':
  [nassh.configDefCategories.Appearance, null, 'tristate',
   'True if we should use bold weight font for text with the bold/bright ' +
   'attribute.  False to use the normal weight font.  Null to autodetect.'],

  'enable-bold-as-bright':
  [nassh.configDefCategories.Appearance, true, 'bool',
   'True if we should use bright colors (8-15 on a 16 color palette) ' +
   'for any text with the bold attribute.  False otherwise.'],

  'enable-clipboard-notice':
  [nassh.configDefCategories.CopyPaste, true, 'bool',
   'Show a message in the terminal when the host writes to the clipboard.'],

  'enable-clipboard-write':
  [nassh.configDefCategories.CopyPaste, true, 'bool',
   'Allow the host to write directly to the system clipboard.'],

  'enable-dec12':
  [nassh.configDefCategories.Miscellaneous, false, 'bool',
   'Respect the host\'s attempt to change the cursor blink status using ' +
   'DEC Private Mode 12.'],

  'font-family':
  [nassh.configDefCategories.Appearance,
   '"DejaVu Sans Mono", "Everson Mono", FreeMono, "Menlo", "Terminal", ' +
   'monospace', 'string',
   'Default font family for the terminal text.'],

  'font-size':
  [nassh.configDefCategories.Appearance, 15, 'int',
   'The default font size in pixels.'],

  'font-smoothing':
  [nassh.configDefCategories.Appearance, 'antialiased', 'string',
   'CSS font-smoothing property.'],

  'foreground-color':
  [nassh.configDefCategories.Appearance, 'rgb(240, 240, 240)', 'color',
   'The foreground color for text with no other color attributes.'],

  'home-keys-scroll':
  [nassh.configDefCategories.Keyboard, false, 'bool',
   'If true, home/end will control the terminal scrollbar and shift home/end ' +
   'will send the VT keycodes.  If false then home/end sends VT codes and ' +
   'shift home/end scrolls.'],

  'max-string-sequence':
  [nassh.configDefCategories.Encoding, 100000, 'int',
   'Max length of a DCS, OSC, PM, or APS sequence before we give up and ' +
   'ignore the code.'],

  'media-keys-are-fkeys':
  [nassh.configDefCategories.Keyboard, false, 'bool',
   'If true, convert media keys to their Fkey equivalent. If false, let ' +
   'the browser handle the keys.'],

  'meta-sends-escape':
  [nassh.configDefCategories.Keyboard, true, 'bool',
   'Set whether the meta key sends a leading escape or not.'],

  'mouse-paste-button':
  [nassh.configDefCategories.CopyPaste, null, [null, 0, 1, 2, 3, 4, 5, 6],
   'Mouse paste button, or null to autodetect.\n' +
   '\n' +
   'For autodetect, we\'ll try to enable middle button paste for non-X11 ' +
   'platforms.  On X11 we move it to button 3.'],

  'page-keys-scroll':
  [nassh.configDefCategories.Keyboard, false, 'bool',
   'If true, page up/down will control the terminal scrollbar and shift ' +
   'page up/down will send the VT keycodes.  If false then page up/down ' +
   'sends VT codes and shift page up/down scrolls.'],

  'pass-alt-number':
  [nassh.configDefCategories.Keyboard, false, 'bool',
   'If true, Alt-1..9 will be handled by the browser.  If false, Alt-1..9 ' +
   'will be sent to the host.'],

  'pass-ctrl-number':
  [nassh.configDefCategories.Keyboard, false, 'bool',
   'If true, Ctrl-1..9 will be handled by the browser.  If false, Ctrl-1..9 ' +
   'will be sent to the host.'],

  'pass-meta-number':
  [nassh.configDefCategories.Keyboard, false, 'bool',
   'If true, Meta-1..9 will be handled by the browser.  If false, Meta-1..9 ' +
   'will be sent to the host.'],

  'pass-meta-v':
  [nassh.configDefCategories.Keyboard, true, 'bool',
   'Set whether meta-V gets passed to host.'],

  'receive-encoding':
  [nassh.configDefCategories.Encoding, 'utf-8', ['utf-8', 'raw'],
   'Set the expected encoding for data received from the host.'],

  'scroll-on-keystroke':
  [nassh.configDefCategories.Scrolling, true, 'bool',
   'If true, scroll to the bottom on any keystroke.'],

  'scroll-on-output':
  [nassh.configDefCategories.Scrolling, false, 'bool',
   'If true, scroll to the bottom on terminal output.'],

  'scrollbar-visible':
  [nassh.configDefCategories.Scrolling, true, 'bool',
   'The vertical scrollbar mode.'],

  'send-encoding':
  [nassh.configDefCategories.Encoding, 'utf-8', ['utf-8', 'raw'],
   'Set the encoding for data sent to host.'],

  'shift-insert-paste':
  [nassh.configDefCategories.Keyboard, true, 'bool',
   'Shift + Insert pastes if true, sent to host if false.'],

  'user-css':
  [nassh.configDefCategories.Appearance, '', 'url',
   'User stylesheet to include in the terminal document.'],

  'alt-gr-mode':
  [nassh.configDefCategories.Keyboard, null,
   [null, 'none', 'ctrl-alt', 'left-alt', 'right-alt'],
   'Select an AltGr detection hack^Wheuristic.\n' +
   '\n' +
   '\'auto\': Autodetect based on navigator.language:\n' +
   '      \'en-us\' => \'none\', else => \'right-alt\'\n' +
   '\'none\': Disable any AltGr related munging.\n' +
   '\'ctrl-alt\': Assume Ctrl+Alt means AltGr.\n' +
   '\'left-alt\': Assume left Alt means AltGr.\n' +
   '\'right-alt\': Assume right Alt means AltGr.\n'],

  'close-on-exit':
  [nassh.configDefCategories.Miscellaneous, true, 'bool',
   'Whether or not to close the window when the command exits.'],

  'character-map-overrides':
  [nassh.configDefCategories.Keyboard, null, 'value',
    'This is specified as an object. It is a sparse array, where each property ' +
    'is the character set code and the value is an object that is a sparse array ' +
    'itself. In that sparse array, each property is the received character and ' +
    'the value is the displayed character.\n' +
    '\n' +
    'For example:\n' +
    '{"0":{"+":"\\u2192",",":"\\u2190","-":"\\u2191",".":"\\u2193","0":"\\u2588"}}'
  ],

  'environment':
  [nassh.configDefCategories.Miscellaneous, {'TERM': 'xterm-256color'}, 'value',
    'The default environment variables, as an object.'],

  'scroll-wheel-move-multiplier':
  [nassh.configDefCategories.Scrolling, 1, 'int',
    'The multiplier for the pixel delta in mousewheel event caused by the ' +
    'scroll wheel. Alters how fast the page scrolls.']

};
