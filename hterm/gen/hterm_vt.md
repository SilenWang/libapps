[TOC]


# Global





* * *

### VT(terminal) 

Constructor for the VT escape sequence interpreter.

The interpreter operates on a terminal object capable of performing cursor
move operations, painting characters, etc.

This interpreter is intended to be compatible with xterm, though it
ignores some of the more esoteric escape sequences.

Some sequences are marked "Will not implement", meaning that they aren't
considered relevant to hterm and will probably never be implemented.

Others are marked "Not currently implemented", meaning that they are lower
priority items that may be useful to implement at some point.

See also:
  [VT100] VT100 User Guide
          http://vt100.net/docs/vt100-ug/chapter3.html
  [VT510] VT510 Video Terminal Programmer Information
          http://vt100.net/docs/vt510-rm/contents
  [XTERM] Xterm Control Sequences
          http://invisible-island.net/xterm/ctlseqs/ctlseqs.html
  [CTRL]  Wikipedia: C0 and C1 Control Codes
          http://en.wikipedia.org/wiki/C0_and_C1_control_codes
  [CSI]   Wikipedia: ANSI Escape Code
          http://en.wikipedia.org/wiki/Control_Sequence_Introducer
  man 5 terminfo, man infocmp, infocmp -L xterm-new

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| terminal | `hterm.Terminal` | | Terminal to use with the interpreter. |



### ParseState(defaultFunc, opt_buf) 

ParseState constructor.

This object tracks the current state of the parse.  It has fields for the
current buffer, position in the buffer, and the parse function.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| defaultFunc | `function` | | The default parser function. |
| opt_buf | `string` | | Optional string to use as the current buffer. |



### reset() 

Reset the parser function, buffer, and position.




### resetParseFunction() 

Reset the parser function only.




### resetBuf(buf) 

Reset the buffer and position only.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| buf | `string` | | Optional new value for buf, defaults to null. |



### resetArguments(opt_arg_zero) 

Reset the arguments list only.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| opt_arg_zero | `string` | | Optional initial value for args[0]. |



### iarg(argnum) 

Get an argument as an integer.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| argnum | `number` | | The argument number to retreive. |



### advance(count) 

Advance the parse postion.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| count | `integer` | | The number of bytes to advance. |



### peekRemainingBuf() 

Return the remaining portion of the buffer without affecting the parse
position.


**Returns**: `string`, The remaining portion of the buffer.


### peekChar() 

Return the next single character in the buffer without affecting the parse
position.


**Returns**: `string`, The next character in the buffer.


### consumeChar() 

Return the next single character in the buffer and advance the parse
position one byte.


**Returns**: `string`, The next character in the buffer.


### isComplete() 

Return true if the buffer is empty, or the position is past the end.




### onTerminalMouse_() 

Handle terminal mouse events.

See the "Mouse Tracking" section of [xterm].




### interpret() 

Interpret a string of characters, displaying the results on the associated
terminal object.

The buffer will be decoded according to the 'receive-encoding' preference.




### decode() 

Decode a string according to the 'receive-encoding' preference.




### encodeUTF8() 

Encode a UTF-16 string as UTF-8.

See also: http://en.wikipedia.org/wiki/UTF-16




### decodeUTF8() 

Decode a UTF-8 string into UTF-16.




### parseUnknown_() 

The default parse function.

This will scan the string for the first 1-byte control character (C0/C1
characters from [CTRL]).  Any plain text coming before the code will be
printed to the terminal, then the control character will be dispatched.




### parseCSI_() 

Parse a Control Sequence Introducer code and dispatch it.

See [CSI] for some useful information about these codes.




### parseUntilStringTerminator_() 

Skip over the string until the next String Terminator (ST, 'ESC \') or
Bell (BEL, '\x07').

The string is accumulated in parseState.args[0].  Make sure to reset the
arguments (with parseState.resetArguments) before starting the parse.

You can detect that parsing in complete by checking that the parse
function has changed back to the default parse function.

If we encounter more than maxStringSequence characters, we send back
the unterminated sequence to be re-parsed with the default parser function.


**Returns**: `boolean`, If true, parsing is ongoing or complete.  If false, we've
    exceeded the max string sequence.


### dispatch() 

Dispatch to the function that handles a given CC1, ESC, or CSI or VT52 code.




### setANSIMode() 

Set one of the ANSI defined terminal mode bits.

Invoked in response to SM/RM.

Expected values for code:
  2 - Keyboard Action Mode (AM).  Will not implement.
  4 - Insert Mode (IRM).
  12 - Send/receive (SRM).  Will not implement.
  20 - Automatic Newline (LNM).

Unexpected and unimplemented values are silently ignored.




### setDECMode() 

Set or reset one of the DEC Private modes.

Invoked in response to DECSET/DECRST.

Expected values for code:
     1 - Application Cursor Keys (DECCKM).
     2 - [!] Designate USASCII for character sets G0-G3 (DECANM), and set
         VT100 mode.
     3 - 132 Column Mode (DECCOLM).
     4 - [x] Smooth (Slow) Scroll (DECSCLM).
     5 - Reverse Video (DECSCNM).
     6 - Origin Mode (DECOM).
     7 - Wraparound Mode (DECAWM).
     8 - [x] Auto-repeat Keys (DECARM).
     9 - [!] Send Mouse X & Y on button press.
    10 - [x] Show toolbar (rxvt).
    12 - Start Blinking Cursor (att610).
    18 - [!] Print form feed (DECPFF).
    19 - [x] Set print extent to full screen (DECPEX).
    25 - Show Cursor (DECTCEM).
    30 - [!] Show scrollbar (rxvt).
    35 - [x] Enable font-shifting functions (rxvt).
    38 - [x] Enter Tektronix Mode (DECTEK).
    40 - Allow 80 - 132 Mode.
    41 - [!] more(1) fix (see curses resource).
    42 - [!] Enable Nation Replacement Character sets (DECNRCM).
    44 - [!] Turn On Margin Bell.
    45 - Reverse-wraparound Mode.
    46 - [x] Start Logging.
    47 - [!] Use Alternate Screen Buffer.
    66 - [!] Application keypad (DECNKM).
    67 - Backarrow key sends backspace (DECBKM).
  1000 - Send Mouse X & Y on button press and release.  (MOUSE_REPORT_CLICK)
  1001 - [!] Use Hilite Mouse Tracking.
  1002 - Use Cell Motion Mouse Tracking.  (MOUSE_REPORT_DRAG)
  1003 - [!] Use All Motion Mouse Tracking.
  1004 - [!] Send FocusIn/FocusOut events.
  1005 - [!] Enable Extended Mouse Mode.
  1010 - Scroll to bottom on tty output (rxvt).
  1011 - Scroll to bottom on key press (rxvt).
  1034 - [x] Interpret "meta" key, sets eighth bit.
  1035 - [x] Enable special modifiers for Alt and NumLock keys.
  1036 - Send ESC when Meta modifies a key.
  1037 - [!] Send DEL from the editing-keypad Delete key.
  1039 - Send ESC when Alt modifies a key.
  1040 - [x] Keep selection even if not highlighted.
  1041 - [x] Use the CLIPBOARD selection.
  1042 - [!] Enable Urgency window manager hint when Control-G is received.
  1043 - [!] Enable raising of the window when Control-G is received.
  1047 - [!] Use Alternate Screen Buffer.
  1048 - Save cursor as in DECSC.
  1049 - Save cursor as in DECSC and use Alternate Screen Buffer, clearing
         it first. (This may be disabled by the titeInhibit resource). This
         combines the effects of the 1047 and 1048 modes. Use this with
         terminfo-based applications rather than the 47 mode.
  1050 - [!] Set terminfo/termcap function-key mode.
  1051 - [x] Set Sun function-key mode.
  1052 - [x] Set HP function-key mode.
  1053 - [x] Set SCO function-key mode.
  1060 - [x] Set legacy keyboard emulation (X11R6).
  1061 - [!] Set VT220 keyboard emulation.
  2004 - Set bracketed paste mode.

[!] - Not currently implemented, may be in the future.
[x] - Will not implement.




### ignore() 

Function shared by control characters and escape sequences that are
ignored.




### &#39;\x00&#39;() 

Null (NUL).

Silently ignored.




### &#39;\x07&#39;() 

Ring Bell (BEL).




### &#39;\x08&#39;() 

Backspace (BS).

Move the cursor to the left one character position, unless it is at the
left margin, in which case no action occurs.




### &#39;\x09&#39;() 

Horizontal Tab (HT).

Move the cursor to the next tab stop, or to the right margin if no further
tab stops are present on the line.




### &#39;\x0a&#39;() 

Line Feed (LF).

This code causes a line feed or a new line operation.  See Automatic
Newline (LNM).




### &#39;\x0c&#39;() 

Form Feed (FF).

Interpreted as LF.




### &#39;\x0d&#39;() 

Carriage Return (CR).

Move cursor to the left margin on the current line.




### &#39;\x0e&#39;() 

Shift Out (SO), aka Lock Shift 0 (LS1).

Invoke G1 character set in GL.




### &#39;\x0f&#39;() 

Shift In (SI), aka Lock Shift 0 (LS0).

Invoke G0 character set in GL.




### &#39;\x18&#39;() 

Cancel (CAN).

If sent during a control sequence, the sequence is immediately terminated
and not executed.

It also causes the error character to be displayed.




### &#39;\x1b&#39;() 

Escape (ESC).




### &#39;\x20&#39;() 

ESC \x20 - Unclear to me where these originated, possibly in xterm.

Not currently implemented:
  ESC \x20 F - Select 7 bit escape codes in responses (S7C1T).
  ESC \x20 G - Select 8 bit escape codes in responses (S8C1T).
               NB: We currently assume S7C1T always.

Will not implement:
  ESC \x20 L - Set ANSI conformance level 1.
  ESC \x20 M - Set ANSI conformance level 2.
  ESC \x20 N - Set ANSI conformance level 3.




### &#39;#&#39;() 

DEC 'ESC #' sequences.

Handled:
  ESC # 8 - DEC Screen Alignment Test (DECALN).
            Fills the terminal with 'E's.  Used liberally by vttest.

Ignored:
  ESC # 3 - DEC double-height line, top half (DECDHL).
  ESC # 4 - DEC double-height line, bottom half (DECDHL).
  ESC # 5 - DEC single-width line (DECSWL).
  ESC # 6 - DEC double-width line (DECDWL).




### &#39;%&#39;() 

'ESC %' sequences, character set control.  Not currently implemented.

To be implemented (currently ignored):
  ESC % @ - Set ISO 8859-1 character set.
  ESC % G - Set UTF-8 character set.

All other ESC # sequences are echoed to the terminal.

TODO(rginda): Implement.




### &#39;7&#39;() 

Save Cursor (DECSC).




### &#39;8&#39;() 

Restore Cursor (DECSC).




### &#39;=&#39;() 

Application keypad (DECPAM).




### &#39;&gt;&#39;() 

Normal keypad (DECPNM).




### &#39;c&#39;() 

Full Reset (RIS).




### &#39;n&#39;() 

Lock Shift 2 (LS2)

Invoke the G2 Character Set as GL.




### &#39;o&#39;() 

Lock Shift 3 (LS3)

Invoke the G3 Character Set as GL.




### &#39;|&#39;() 

Lock Shift 2, Right (LS3R)

Invoke the G3 Character Set as GR.




### &#39;}&#39;() 

Lock Shift 2, Right (LS2R)

Invoke the G2 Character Set as GR.




### &#39;~&#39;() 

Lock Shift 1, Right (LS1R)

Invoke the G1 Character Set as GR.




### &#39;0&#39;() 

Change icon name and window title.

We only change the window title.




### &#39;4&#39;() 

Set/read color palette.




### &#39;50&#39;() 

Set the cursor shape.

Parameter is expected to be in the form "CursorShape=number", where number is
one of:

  0 - Block
  1 - I-Beam
  2 - Underline

This is a bit of a de-facto standard supported by iTerm 2 and Konsole.  See
also: DECSCUSR.

Invalid numbers will restore the cursor to the block shape.




### &#39;52&#39;() 

Set/read system clipboard.

Read is not implemented due to security considerations.  A remote app
that is able to both write and read to the clipboard could essentially
take over your session.

The clipboard data will be decoded according to the 'receive-encoding'
preference.




### &#39;@&#39;() 

Insert (blank) characters (ICH).




### &#39;A&#39;() 

Cursor Up (CUU).




### &#39;B&#39;() 

Cursor Down (CUD).




### &#39;C&#39;() 

Cursor Forward (CUF).




### &#39;D&#39;() 

Cursor Backward (CUB).




### &#39;E&#39;() 

Cursor Next Line (CNL).

This is like Cursor Down, except the cursor moves to the beginning of the
line as well.




### &#39;F&#39;() 

Cursor Preceding Line (CPL).

This is like Cursor Up, except the cursor moves to the beginning of the
line as well.




### &#39;G&#39;() 

Cursor Character Absolute (CHA).




### &#39;H&#39;() 

Cursor Position (CUP).




### &#39;I&#39;() 

Cursor Forward Tabulation (CHT).




### &#39;L&#39;() 

Insert Lines (IL).




### &#39;M&#39;() 

Delete Lines (DL).




### &#39;P&#39;() 

Delete Characters (DCH).

This command shifts the line contents left, starting at the cursor position.




### &#39;S&#39;() 

Scroll Up (SU).




### &#39;T&#39;() 

Scroll Down (SD).
Also 'Initiate highlight mouse tracking'.  Will not implement this part.




### &#39;X&#39;() 

Erase Characters (ECH).




### &#39;Z&#39;() 

Cursor Backward Tabulation (CBT).




### &#39;`&#39;() 

Character Position Absolute (HPA).




### &#39;c&#39;() 

Send Device Attributes (Primary DA).

TODO(rginda): This is hardcoded to send back 'VT100 with Advanced Video
Option', but it may be more correct to send a VT220 response once
we fill out the 'Not currently implemented' parts.




### &#39;&gt;c&#39;() 

Send Device Attributes (Secondary DA).

TODO(rginda): This is hardcoded to send back 'VT100' but it may be more
correct to send a VT220 response once we fill out more 'Not currently
implemented' parts.




### &#39;d&#39;() 

Line Position Absolute (VPA).




### &#39;g&#39;() 

Tab Clear (TBC).




### &#39;h&#39;() 

Set Mode (SM).




### &#39;?h&#39;() 

DEC Private Mode Set (DECSET).




### &#39;l&#39;() 

Reset Mode (RM).




### &#39;?l&#39;() 

DEC Private Mode Reset (DECRST).




### &#39;m&#39;() 

Character Attributes (SGR).

Iterate through the list of arguments, applying the following attribute
changes based on the argument value...

   0 Normal (default).
   1 Bold.
   2 Faint.
   3 Italic (non-xterm).
   4 Underlined.
   5 Blink (appears as Bold).
   7 Inverse.
   8 Invisible, i.e., hidden (VT300).
   9 Crossed out (ECMA-48).
  22 Normal (neither bold nor faint).
  23 Not italic (non-xterm).
  24 Not underlined.
  25 Steady (not blinking).
  27 Positive (not inverse).
  28 Visible, i.e., not hidden (VT300).
  29 Not crossed out (ECMA-48).
  30 Set foreground color to Black.
  31 Set foreground color to Red.
  32 Set foreground color to Green.
  33 Set foreground color to Yellow.
  34 Set foreground color to Blue.
  35 Set foreground color to Magenta.
  36 Set foreground color to Cyan.
  37 Set foreground color to White.
  39 Set foreground color to default (original).
  40 Set background color to Black.
  41 Set background color to Red.
  42 Set background color to Green.
  43 Set background color to Yellow.
  44 Set background color to Blue.
  45 Set background color to Magenta.
  46 Set background color to Cyan.
  47 Set background color to White.
  49 Set background color to default (original)

Non-xterm (italic) codes have mixed support, but are supported by both
gnome-terminal and rxvt and are recognized as CSI codes on Wikipedia
(http://en.wikipedia.org/wiki/ANSI_escape_code).

For 16-color support, the following apply.

  90 Set foreground color to Bright Black.
  91 Set foreground color to Bright Red.
  92 Set foreground color to Bright Green.
  93 Set foreground color to Bright Yellow.
  94 Set foreground color to Bright Blue.
  95 Set foreground color to Bright Magenta.
  96 Set foreground color to Bright Cyan.
  97 Set foreground color to Bright White.
 100 Set background color to Bright Black.
 101 Set background color to Bright Red.
 102 Set background color to Bright Green.
 103 Set background color to Bright Yellow.
 104 Set background color to Bright Blue.
 105 Set background color to Bright Magenta.
 106 Set background color to Bright Cyan.
 107 Set background color to Bright White.

For 88- or 256-color support, the following apply.
 38 ; 5 ; P Set foreground color to P.
 48 ; 5 ; P Set background color to P.

 For true color (24-bit) support, the following apply.
 38 ; 2 ; R ; G ; B Set foreground color to rgb(R, G, B)
 48 ; 2 ; R ; G ; B Set background color to rgb(R, G, B)

Note that most terminals consider "bold" to be "bold and bright".  In
some documents the bold state is even referred to as bright.  We interpret
bold as bold-bright here too, but only when the "bold" setting comes before
the color selection.




### &#39;n&#39;() 

Device Status Report (DSR, DEC Specific).

5 - Status Report. Result (OK) is CSI 0 n
6 - Report Cursor Position (CPR) [row;column]. Result is CSI r ; c R




### &#39;?n&#39;() 

Device Status Report (DSR, DEC Specific).

6  - Report Cursor Position (CPR) [row;column] as CSI ? r ; c R
15 - Report Printer status as CSI ? 1 0 n (ready) or
     CSI ? 1 1 n (not ready).
25 - Report UDK status as CSI ? 2 0 n (unlocked) or CSI ? 2 1 n (locked).
26 - Report Keyboard status as CSI ? 2 7 ; 1 ; 0 ; 0 n (North American).
     The last two parameters apply to VT400 & up, and denote keyboard ready
     and LK01 respectively.
53 - Report Locator status as CSI ? 5 3 n Locator available, if compiled-in,
     or CSI ? 5 0 n No Locator, if not.




### &#39;!p&#39;() 

Soft terminal reset (DECSTR).




### &#39; q&#39;() 

Set cursor style (DECSCUSR, VT520).

  0 - Blinking block.
  1 - Blinking block (default).
  2 - Steady block.
  3 - Blinking underline.
  4 - Steady underline.




### &#39;r&#39;() 

Set Scrolling Region (DECSTBM).




### &#39;s&#39;() 

Save cursor (ANSI.SYS)




### &#39;u&#39;() 

Restore cursor (ANSI.SYS).




### &#39;z&#39;() 

vt_tiledata (as used by NAOhack and UnNetHack)
(see http://nethackwiki.com/wiki/Vt_tiledata for more info)

Implemented as far as we care (start a glyph and end a glyph).





* * *








