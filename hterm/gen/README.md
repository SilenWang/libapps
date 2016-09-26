[TOC]

Functions
=========


###[&#39; q&#39;](hterm_vt.md):
Set cursor style (DECSCUSR, VT520).

  0 - Blinking block.
  1 - Blinking block (default).
  2 - Steady block.
  3 - Blinking underline.
  4 - Steady underline. (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[&#39;!p&#39;](hterm_vt.md):
Soft terminal reset (DECSTR). (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[&#39;#&#39;](hterm_vt.md):
DEC &#39;ESC #&#39; sequences.

Handled:
  ESC # 8 - DEC Screen Alignment Test (DECALN).
            Fills the terminal with &#39;E&#39;s.  Used liberally by vttest.

Ignored:
  ESC # 3 - DEC double-height line, top half (DECDHL).
  ESC # 4 - DEC double-height line, bottom half (DECDHL).
  ESC # 5 - DEC single-width line (DECSWL).
  ESC # 6 - DEC double-width line (DECDWL). (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[&#39;%&#39;](hterm_vt.md):
&#39;ESC %&#39; sequences, character set control.  Not currently implemented.

To be implemented (currently ignored):
  ESC % @ - Set ISO 8859-1 character set.
  ESC % G - Set UTF-8 character set.

All other ESC # sequences are echoed to the terminal.

TODO(rginda): Implement. (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[&#39;0&#39;](hterm_vt.md):
Change icon name and window title.

We only change the window title. (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[&#39;4&#39;](hterm_vt.md):
Set&#x2F;read color palette. (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[&#39;50&#39;](hterm_vt.md):
Set the cursor shape.

Parameter is expected to be in the form &quot;CursorShape=number&quot;, where number is
one of:

  0 - Block
  1 - I-Beam
  2 - Underline

This is a bit of a de-facto standard supported by iTerm 2 and Konsole.  See
also: DECSCUSR.

Invalid numbers will restore the cursor to the block shape. (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[&#39;52&#39;](hterm_vt.md):
Set&#x2F;read system clipboard.

Read is not implemented due to security considerations.  A remote app
that is able to both write and read to the clipboard could essentially
take over your session.

The clipboard data will be decoded according to the &#39;receive-encoding&#39;
preference. (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[&#39;7&#39;](hterm_vt.md):
Save Cursor (DECSC). (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[&#39;8&#39;](hterm_vt.md):
Restore Cursor (DECSC). (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[&#39;=&#39;](hterm_vt.md):
Application keypad (DECPAM). (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[&#39;&gt;&#39;](hterm_vt.md):
Normal keypad (DECPNM). (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[&#39;&gt;c&#39;](hterm_vt.md):
Send Device Attributes (Secondary DA).

TODO(rginda): This is hardcoded to send back &#39;VT100&#39; but it may be more
correct to send a VT220 response once we fill out more &#39;Not currently
implemented&#39; parts. (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[&#39;?h&#39;](hterm_vt.md):
DEC Private Mode Set (DECSET). (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[&#39;?l&#39;](hterm_vt.md):
DEC Private Mode Reset (DECRST). (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[&#39;?n&#39;](hterm_vt.md):
Device Status Report (DSR, DEC Specific).

6  - Report Cursor Position (CPR) [row;column] as CSI ? r ; c R
15 - Report Printer status as CSI ? 1 0 n (ready) or
     CSI ? 1 1 n (not ready).
25 - Report UDK status as CSI ? 2 0 n (unlocked) or CSI ? 2 1 n (locked).
26 - Report Keyboard status as CSI ? 2 7 ; 1 ; 0 ; 0 n (North American).
     The last two parameters apply to VT400 &amp; up, and denote keyboard ready
     and LK01 respectively.
53 - Report Locator status as CSI ? 5 3 n Locator available, if compiled-in,
     or CSI ? 5 0 n No Locator, if not. (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[&#39;@&#39;](hterm_vt.md):
Insert (blank) characters (ICH). (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[&#39;A&#39;](hterm_vt.md):
Cursor Up (CUU). (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[&#39;B&#39;](hterm_vt.md):
Cursor Down (CUD). (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[&#39;C&#39;](hterm_vt.md):
Cursor Forward (CUF). (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[&#39;D&#39;](hterm_vt.md):
Cursor Backward (CUB). (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[&#39;E&#39;](hterm_vt.md):
Cursor Next Line (CNL).

This is like Cursor Down, except the cursor moves to the beginning of the
line as well. (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[&#39;F&#39;](hterm_vt.md):
Cursor Preceding Line (CPL).

This is like Cursor Up, except the cursor moves to the beginning of the
line as well. (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[&#39;G&#39;](hterm_vt.md):
Cursor Character Absolute (CHA). (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[&#39;H&#39;](hterm_vt.md):
Cursor Position (CUP). (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[&#39;I&#39;](hterm_vt.md):
Cursor Forward Tabulation (CHT). (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[&#39;L&#39;](hterm_vt.md):
Insert Lines (IL). (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[&#39;M&#39;](hterm_vt.md):
Delete Lines (DL). (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[&#39;P&#39;](hterm_vt.md):
Delete Characters (DCH).

This command shifts the line contents left, starting at the cursor position. (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[&#39;S&#39;](hterm_vt.md):
Scroll Up (SU). (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[&#39;T&#39;](hterm_vt.md):
Scroll Down (SD).
Also &#39;Initiate highlight mouse tracking&#39;.  Will not implement this part. (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[&#39;X&#39;](hterm_vt.md):
Erase Characters (ECH). (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[&#39;Z&#39;](hterm_vt.md):
Cursor Backward Tabulation (CBT). (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[&#39;\x00&#39;](hterm_vt.md):
Null (NUL).

Silently ignored. (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[&#39;\x07&#39;](hterm_vt.md):
Ring Bell (BEL). (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[&#39;\x08&#39;](hterm_vt.md):
Backspace (BS).

Move the cursor to the left one character position, unless it is at the
left margin, in which case no action occurs. (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[&#39;\x09&#39;](hterm_vt.md):
Horizontal Tab (HT).

Move the cursor to the next tab stop, or to the right margin if no further
tab stops are present on the line. (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[&#39;\x0a&#39;](hterm_vt.md):
Line Feed (LF).

This code causes a line feed or a new line operation.  See Automatic
Newline (LNM). (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[&#39;\x0c&#39;](hterm_vt.md):
Form Feed (FF).

Interpreted as LF. (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[&#39;\x0d&#39;](hterm_vt.md):
Carriage Return (CR).

Move cursor to the left margin on the current line. (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[&#39;\x0e&#39;](hterm_vt.md):
Shift Out (SO), aka Lock Shift 0 (LS1).

Invoke G1 character set in GL. (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[&#39;\x0f&#39;](hterm_vt.md):
Shift In (SI), aka Lock Shift 0 (LS0).

Invoke G0 character set in GL. (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[&#39;\x18&#39;](hterm_vt.md):
Cancel (CAN).

If sent during a control sequence, the sequence is immediately terminated
and not executed.

It also causes the error character to be displayed. (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[&#39;\x1b&#39;](hterm_vt.md):
Escape (ESC). (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[&#39;\x20&#39;](hterm_vt.md):
ESC \x20 - Unclear to me where these originated, possibly in xterm.

Not currently implemented:
  ESC \x20 F - Select 7 bit escape codes in responses (S7C1T).
  ESC \x20 G - Select 8 bit escape codes in responses (S8C1T).
               NB: We currently assume S7C1T always.

Will not implement:
  ESC \x20 L - Set ANSI conformance level 1.
  ESC \x20 M - Set ANSI conformance level 2.
  ESC \x20 N - Set ANSI conformance level 3. (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[&#39;`&#39;](hterm_vt.md):
Character Position Absolute (HPA). (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[&#39;c&#39;](hterm_vt.md):
Send Device Attributes (Primary DA).

TODO(rginda): This is hardcoded to send back &#39;VT100 with Advanced Video
Option&#39;, but it may be more correct to send a VT220 response once
we fill out the &#39;Not currently implemented&#39; parts. (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[&#39;c&#39;](hterm_vt.md):
Full Reset (RIS). (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[&#39;d&#39;](hterm_vt.md):
Line Position Absolute (VPA). (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[&#39;g&#39;](hterm_vt.md):
Tab Clear (TBC). (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[&#39;h&#39;](hterm_vt.md):
Set Mode (SM). (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[&#39;l&#39;](hterm_vt.md):
Reset Mode (RM). (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[&#39;m&#39;](hterm_vt.md):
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
(http:&#x2F;&#x2F;en.wikipedia.org&#x2F;wiki&#x2F;ANSI_escape_code).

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

Note that most terminals consider &quot;bold&quot; to be &quot;bold and bright&quot;.  In
some documents the bold state is even referred to as bright.  We interpret
bold as bold-bright here too, but only when the &quot;bold&quot; setting comes before
the color selection. (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[&#39;n&#39;](hterm_vt.md):
Lock Shift 2 (LS2)

Invoke the G2 Character Set as GL. (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[&#39;n&#39;](hterm_vt.md):
Device Status Report (DSR, DEC Specific).

5 - Status Report. Result (OK) is CSI 0 n
6 - Report Cursor Position (CPR) [row;column]. Result is CSI r ; c R (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[&#39;o&#39;](hterm_vt.md):
Lock Shift 3 (LS3)

Invoke the G3 Character Set as GL. (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[&#39;r&#39;](hterm_vt.md):
Set Scrolling Region (DECSTBM). (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[&#39;s&#39;](hterm_vt.md):
Save cursor (ANSI.SYS) (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[&#39;u&#39;](hterm_vt.md):
Restore cursor (ANSI.SYS). (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[&#39;z&#39;](hterm_vt.md):
vt_tiledata (as used by NAOhack and UnNetHack)
(see http:&#x2F;&#x2F;nethackwiki.com&#x2F;wiki&#x2F;Vt_tiledata for more info)

Implemented as far as we care (start a glyph and end a glyph). (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[&#39;|&#39;](hterm_vt.md):
Lock Shift 2, Right (LS3R)

Invoke the G3 Character Set as GR. (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[&#39;}&#39;](hterm_vt.md):
Lock Shift 2, Right (LS2R)

Invoke the G2 Character Set as GR. (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[&#39;~&#39;](hterm_vt.md):
Lock Shift 1, Right (LS1R)

Invoke the G1 Character Set as GR. (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[Bindings](hterm_keyboard_bindings.md):
A mapping from hterm.Keyboard.KeyPattern to an action.

TODO(rginda): For now this bindings code is only used for user overrides.
hterm.Keyboard.KeyMap still handles all of the built-in key mappings.
It&#39;d be nice if we migrated that over to be hterm.Keyboard.Bindings based. (in [..&#x2F;js&#x2F;hterm_keyboard_bindings.js](../js/hterm_keyboard_bindings.js))



###[CharacterMap](hterm_vt_character_map.md):
Character map object. (in [..&#x2F;js&#x2F;hterm_vt_character_map.js](../js/hterm_vt_character_map.js))



###[Frame](hterm_frame.md):
Construct a new frame for the given terminal. (in [..&#x2F;js&#x2F;hterm_frame.js](../js/hterm_frame.js))



###[IO](hterm_terminal_io.md):
Input&#x2F;Output interface used by commands to communicate with the terminal.

Commands like `nassh` and `crosh` receive an instance of this class as
part of their argv object.  This allows them to write to and read from the
terminal without exposing them to an entire hterm.Terminal instance.

The active command must override the onVTKeystroke() and sendString() methods
of this class in order to receive keystrokes and send output to the correct
destination.

Isolating commands from the terminal provides the following benefits:
- Provides a mechanism to save and restore onVTKeystroke and sendString
  handlers when invoking subcommands (see the push() and pop() methods).
- The isolation makes it easier to make changes in Terminal and supporting
  classes without affecting commands.
- In The Future commands may run in web workers where they would only be able
  to talk to a Terminal instance through an IPC mechanism. (in [..&#x2F;js&#x2F;hterm_terminal_io.js](../js/hterm_terminal_io.js))



###[KeyMap](hterm_keyboard_keymap.md):
The default key map for hterm.

Contains a mapping of keyCodes to keyDefs (aka key definitions).  The key
definition tells the hterm.Keyboard class how to handle keycodes.

This should work for most cases, as the printable characters get handled
in the keypress event.  In that case, even if the keycap is wrong in the
key map, the correct character should be sent.

Different layouts, such as Dvorak should work with this keymap, as those
layouts typically move keycodes around on the keyboard without disturbing
the actual keycaps.

There may be issues with control keys on non-US keyboards or with keyboards
that very significantly from the expectations here, in which case we may
have to invent new key maps.

The sequences defined in this key map come from [XTERM] as referenced in
vt.js, starting with the section titled &quot;Alt and Meta Keys&quot;. (in [..&#x2F;js&#x2F;hterm_keyboard_keymap.js](../js/hterm_keyboard_keymap.js))



###[KeyPattern](hterm_keyboard_keypattern.md):
A record of modifier bits and keycode used to define a key binding.

The modifier names are enumerated in the static KeyPattern.modifiers
property below.  Each modifier can be true, false, or &quot;*&quot;.  True means
the modifier key must be present, false means it must not, and &quot;*&quot; means
it doesn&#39;t matter. (in [..&#x2F;js&#x2F;hterm_keyboard_keypattern.js](../js/hterm_keyboard_keypattern.js))



###[Keyboard](hterm_keyboard.md):
Keyboard handler.

Consumes onKey* events and invokes onVTKeystroke on the associated
hterm.Terminal object.

See also: [XTERM] as referenced in vt.js. (in [..&#x2F;js&#x2F;hterm_keyboard.js](../js/hterm_keyboard.js))



###[MockNotification](hterm_mock_notification.md):
Mock Notification class. See http:&#x2F;&#x2F;www.w3.org&#x2F;TR&#x2F;notifications&#x2F;. (in [..&#x2F;js&#x2F;hterm_mock_notification.js](../js/hterm_mock_notification.js))



###[ParseState](hterm_vt.md):
ParseState constructor.

This object tracks the current state of the parse.  It has fields for the
current buffer, position in the buffer, and the parse function. (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[PreferenceManager](hterm_preference_manager.md):
PreferenceManager subclass managing global NaSSH preferences.

This is currently just an ordered list of known connection profiles. (in [..&#x2F;js&#x2F;hterm_preference_manager.js](../js/hterm_preference_manager.js))



###[PubSub](hterm_pubsub.md):
Utility class used to add publish&#x2F;subscribe&#x2F;unsubscribe functionality to
an existing object. (in [..&#x2F;js&#x2F;hterm_pubsub.js](../js/hterm_pubsub.js))



###[RowCol](hterm.md):
Constructor for a hterm.RowCol record.

Instances of this class have public read&#x2F;write members for row and column.

This class includes an &#39;overflow&#39; bit which is use to indicate that the an
attempt has been made to move the cursor column passed the end of the
screen.  When this happens we leave the cursor column set to the last column
of the screen but set the overflow bit.  In this state cursor movement
happens normally, but any attempt to print new characters causes a cr&#x2F;lf
first. (in [..&#x2F;js&#x2F;hterm.js](../js/hterm.js))



###[Screen](hterm_screen.md):
Create a new screen instance.

The screen initially has no rows and a maximum column count of 0. (in [..&#x2F;js&#x2F;hterm_screen.js](../js/hterm_screen.js))



###[ScrollPort](hterm_scrollport.md):
A &#39;viewport&#39; view of fixed-height rows with support for selection and
copy-to-clipboard.

&#39;Viewport&#39; in this case means that only the visible rows are in the DOM.
If the rowProvider has 100,000 rows, but the ScrollPort is only 25 rows
tall, then only 25 dom nodes are created.  The ScrollPort will ask the
RowProvider to create new visible rows on demand as they are scrolled in
to the visible area.

This viewport is designed so that select and copy-to-clipboard still works,
even when all or part of the selection is scrolled off screen.

Note that the X11 mouse clipboard does not work properly when all or part
of the selection is off screen.  It would be difficult to fix this without
adding significant overhead to pathologically large selection cases.

The RowProvider should return rows rooted by the custom tag name &#39;x-row&#39;.
This ensures that we can quickly assign the correct display height
to the rows with css. (in [..&#x2F;js&#x2F;hterm_scrollport.js](../js/hterm_scrollport.js))



###[Selection](hterm_scrollport.md):
Proxy for the native selection object which understands how to walk up the
DOM to find the containing row node and sort out which comes first. (in [..&#x2F;js&#x2F;hterm_scrollport.js](../js/hterm_scrollport.js))



###[Size](hterm.md):
Constructor for a hterm.Size record.

Instances of this class have public read&#x2F;write members for width and height. (in [..&#x2F;js&#x2F;hterm.js](../js/hterm.js))



###[Terminal](hterm_terminal.md):
Constructor for the Terminal class.

A Terminal pulls together the hterm.ScrollPort, hterm.Screen and hterm.VT100
classes to provide the complete terminal functionality.

There are a number of lower-level Terminal methods that can be called
directly to manipulate the cursor, text, scroll region, and other terminal
attributes.  However, the primary method is interpret(), which parses VT
escape sequences and invokes the appropriate Terminal methods.

This class was heavily influenced by Cory Maccarrone&#39;s Framebuffer class.

TODO(rginda): Eventually we&#39;re going to need to support characters which are
displayed twice as wide as standard latin characters.  This is to support
CJK (and possibly other character sets). (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[VT](hterm_vt.md):
Constructor for the VT escape sequence interpreter.

The interpreter operates on a terminal object capable of performing cursor
move operations, painting characters, etc.

This interpreter is intended to be compatible with xterm, though it
ignores some of the more esoteric escape sequences.

Some sequences are marked &quot;Will not implement&quot;, meaning that they aren&#39;t
considered relevant to hterm and will probably never be implemented.

Others are marked &quot;Not currently implemented&quot;, meaning that they are lower
priority items that may be useful to implement at some point.

See also:
  [VT100] VT100 User Guide
          http:&#x2F;&#x2F;vt100.net&#x2F;docs&#x2F;vt100-ug&#x2F;chapter3.html
  [VT510] VT510 Video Terminal Programmer Information
          http:&#x2F;&#x2F;vt100.net&#x2F;docs&#x2F;vt510-rm&#x2F;contents
  [XTERM] Xterm Control Sequences
          http:&#x2F;&#x2F;invisible-island.net&#x2F;xterm&#x2F;ctlseqs&#x2F;ctlseqs.html
  [CTRL]  Wikipedia: C0 and C1 Control Codes
          http:&#x2F;&#x2F;en.wikipedia.org&#x2F;wiki&#x2F;C0_and_C1_control_codes
  [CSI]   Wikipedia: ANSI Escape Code
          http:&#x2F;&#x2F;en.wikipedia.org&#x2F;wiki&#x2F;Control_Sequence_Introducer
  man 5 terminfo, man infocmp, infocmp -L xterm-new (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[addBehavior](hterm_pubsub.md):
Add publish, subscribe, and unsubscribe methods to an existing object.

No other properties of the object are touched, so there is no need to
worry about clashing private properties. (in [..&#x2F;js&#x2F;hterm_pubsub.js](../js/hterm_pubsub.js))



###[addBinding](hterm_keyboard_bindings.md):
Add a new binding.

If a binding for the keyPattern already exists it will be overridden.

More specific keyPatterns take precedence over those with wildcards.  Given
bindings for &quot;Ctrl-A&quot; and &quot;Ctrl-*-A&quot;, and a &quot;Ctrl-A&quot; keydown, the &quot;Ctrl-A&quot;
binding will match even if &quot;Ctrl-*-A&quot; was created last.

If action is a string, it will be passed through hterm.Parser.parseKeyAction.

For example:
  &#x2F;&#x2F; Will replace Ctrl-P keystrokes with the string &quot;hiya!&quot;.
  addBinding(&#39;Ctrl-P&#39;, &quot;&#39;hiya!&#39;&quot;);
  &#x2F;&#x2F; Will cancel the keystroke entirely (make it do nothing).
  addBinding(&#39;Alt-D&#39;, hterm.Keyboard.KeyActions.CANCEL);
  &#x2F;&#x2F; Will execute the code and return the action.
  addBinding(&#39;Ctrl-T&#39;, function() {
    console.log(&#39;Got a T!&#39;);
    return hterm.Keyboard.KeyActions.PASS;
  }); (in [..&#x2F;js&#x2F;hterm_keyboard_bindings.js](../js/hterm_keyboard_bindings.js))



###[addBinding_](hterm_keyboard_bindings.md):
Add a new binding.

Internal API that assumes parsed objects as inputs.
See the public addBinding for more details. (in [..&#x2F;js&#x2F;hterm_keyboard_bindings.js](../js/hterm_keyboard_bindings.js))



###[addBindings](hterm_keyboard_bindings.md):
Add multiple bindings at a time using a map of {string: string, ...}

This uses hterm.Parser to parse the maps key into KeyPatterns, and the
map values into {string|function|KeyAction}.

For example:
 {
   &#x2F;&#x2F; Will replace Ctrl-P keystrokes with the string &quot;hiya!&quot;.
   &#39;Ctrl-P&#39;: &quot;&#39;hiya!&#39;&quot;,
   &#x2F;&#x2F; Will cancel the keystroke entirely (make it do nothing).
   &#39;Alt-D&#39;: hterm.Keyboard.KeyActions.CANCEL,
 } (in [..&#x2F;js&#x2F;hterm_keyboard_bindings.js](../js/hterm_keyboard_bindings.js))



###[addKeyDef](hterm_keyboard_keymap.md):
Add a single key definition.

The definition is a hash containing the following keys: &#39;keyCap&#39;, &#39;normal&#39;,
&#39;control&#39;, and &#39;alt&#39;.

 - keyCap is a string identifying the key.  For printable
   keys, the key cap should be exactly two characters, starting with the
   unshifted version.  For example, &#39;aA&#39;, &#39;bB&#39;, &#39;1!&#39; and &#39;=+&#39;.  For
   non-printable the key cap should be surrounded in square braces, as in
   &#39;[INS]&#39;, &#39;[LEFT]&#39;.  By convention, non-printable keycaps are in uppercase
   but this is not a strict requirement.

 - Normal is the action that should be performed when they key is pressed
   in the absence of any modifier.  See below for the supported actions.

 - Control is the action that should be performed when they key is pressed
   along with the control modifier.  See below for the supported actions.

 - Alt is the action that should be performed when they key is pressed
   along with the alt modifier.  See below for the supported actions.

 - Meta is the action that should be performed when they key is pressed
   along with the meta modifier.  See below for the supported actions.

Actions can be one of the hterm.Keyboard.KeyActions as documented below,
a literal string, or an array.  If the action is a literal string then
the string is sent directly to the host.  If the action is an array it
is taken to be an escape sequence that may be altered by modifier keys.
The second-to-last element of the array will be overwritten with the
state of the modifier keys, as specified in the final table of &quot;PC-Style
Function Keys&quot; from [XTERM]. (in [..&#x2F;js&#x2F;hterm_keyboard_keymap.js](../js/hterm_keyboard_keymap.js))



###[addKeyDefs](hterm_keyboard_keymap.md):
Add mutiple key definitions in a single call.

This function takes the key definitions as variable argument list.  Each
argument is the key definition specified as an array.

(If the function took everything as one big hash we couldn&#39;t detect
duplicates, and there would be a lot more typing involved.)

Each key definition should have 6 elements: (keyCode, keyCap, normal action,
control action, alt action and meta action).  See KeyMap.addKeyDef for the
meaning of these elements. (in [..&#x2F;js&#x2F;hterm_keyboard_keymap.js](../js/hterm_keyboard_keymap.js))



###[addTest](hterm_vt_canned_tests.md):
Overridden addTest method.

This takes only a filename, and constructs a test function that will load
the specified canned data and test it out. (in [..&#x2F;js&#x2F;hterm_vt_canned_tests.js](../js/hterm_vt_canned_tests.js))



###[addTest](hterm_terminal_tests.md):
Overridden addTest method.

Every test in this suite needs to wait for the terminal initialization to
complete asynchronously.  Rather than stick a bunch of biolerplate into each
test case, we use this overridden addTest method to add a proxy around the
actual test. (in [..&#x2F;js&#x2F;hterm_terminal_tests.js](../js/hterm_terminal_tests.js))



###[addTest](hterm_vt_tests.md):
Overridden addTest method.

Every test in this suite needs to wait for the terminal initialization to
complete asynchronously.  Rather than stick a bunch of biolerplate into each
test case, we use this overridden addTest method to add a proxy around the
actual test. (in [..&#x2F;js&#x2F;hterm_vt_tests.js](../js/hterm_vt_tests.js))



###[advance](hterm_vt.md):
Advance the parse postion. (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[appendRows_](hterm_terminal.md):
Create DOM nodes for new rows and append them to the end of the terminal.

This is the only correct way to add a new DOM node for a row.  Notice that
the new row is appended to the bottom of the list of rows, and does not
require renumbering (of the rowIndex property) of previous rows.

If you think you want a new blank row somewhere in the middle of the
terminal, look into moveRows_().

This method does not pay attention to vtScrollTop&#x2F;Bottom, since you should
be using moveRows() in cases where they would matter.

The cursor will be positioned at column 0 of the first inserted line. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[backwardTabStop](hterm_terminal.md):
Move the cursor backward to the previous tab stop, or to the first column
if no previous tab stops are set. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[cacheRowNode_](hterm_scrollport.md):
Place a row node in the cache of visible nodes.

This method may only be used during a redraw_. (in [..&#x2F;js&#x2F;hterm_scrollport.js](../js/hterm_scrollport.js))



###[clear](hterm_terminal.md):
Erase the entire display without changing the cursor position.

The cursor position is unchanged.  This does not respect the scroll
region. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[clear](hterm_keyboard_bindings.md):
Remove all bindings. (in [..&#x2F;js&#x2F;hterm_keyboard_bindings.js](../js/hterm_keyboard_bindings.js))



###[clearAllTabStops](hterm_terminal.md):
Clear all tab stops. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[clearCursorOverflow](hterm_terminal.md):
Clear the cursor&#39;s overflow flag. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[clearCursorRow](hterm_screen.md):
Clear the contents of the cursor row. (in [..&#x2F;js&#x2F;hterm_screen.js](../js/hterm_screen.js))



###[clearHome](hterm_terminal.md):
Erase the entire display and leave the cursor at (0, 0).

This does not respect the scroll region. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[clearScrollback](hterm_parser_identifiers.md):
Clear the terminal and scrollback buffer. (in [..&#x2F;js&#x2F;hterm_parser_identifiers.js](../js/hterm_parser_identifiers.js))



###[clearTabStopAtCursor](hterm_terminal.md):
Clear the tab stop at the current cursor position.

No effect if there is no tab stop at the current cursor position. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[clone](hterm.md):
Return a copy of this record. (in [..&#x2F;js&#x2F;hterm.js](../js/hterm.js))



###[clone](hterm.md):
Return a copy of this record. (in [..&#x2F;js&#x2F;hterm.js](../js/hterm.js))



###[close](hterm_frame.md):
Close this frame. (in [..&#x2F;js&#x2F;hterm_frame.js](../js/hterm_frame.js))



###[closeBellNotifications_](hterm_terminal.md):
Close all web notifications created by terminal bells. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[commitLineOverflow](hterm_screen.md):
Mark the current row as having overflowed to the next line.

The line overflow state is used when converting a range of rows into text.
It makes it possible to recombine two or more overflow terminal rows into
a single line.

This is distinct from the cursor being in the overflow state.  Cursor
overflow indicates that printing at the cursor position will commit a
line overflow, unless it is preceded by a repositioning of the cursor
to a non-overflow state. (in [..&#x2F;js&#x2F;hterm_screen.js](../js/hterm_screen.js))



###[consumeChar](hterm_vt.md):
Return the next single character in the buffer and advance the parse
position one byte. (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[copySelectionToClipboard](hterm_terminal.md):
Copy the current selection to the system clipboard, then clear it after a
short delay. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[copySelectionToClipboard](hterm.md):
Copy the current selection to the system clipboard. (in [..&#x2F;js&#x2F;hterm.js](../js/hterm.js))



###[copyStringToClipboard](hterm_terminal.md):
Copy a string to the system clipboard.

Note: If there is a selected range in the terminal, it&#39;ll be cleared. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[createFrame](hterm_terminal_io.md):
Open an frame in the current terminal window, pointed to the specified
url.

Eventually we&#39;ll probably need size&#x2F;position&#x2F;decoration options.
The user should also be able to move&#x2F;resize the frame. (in [..&#x2F;js&#x2F;hterm_terminal_io.js](../js/hterm_terminal_io.js))



###[cursorDown](hterm_terminal.md):
Move the cursor down a specified number of rows. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[cursorLeft](hterm_terminal.md):
Move the cursor left a specified number of columns.

If reverse wraparound mode is enabled and the previous row wrapped into
the current row then we back up through the wraparound as well. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[cursorRight](hterm_terminal.md):
Move the cursor right a specified number of columns. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[cursorUp](hterm_terminal.md):
Move the cursor up a specified number of rows. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[decode](hterm_vt.md):
Decode a string according to the &#39;receive-encoding&#39; preference. (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[decodeUTF8](hterm_vt.md):
Decode a UTF-8 string into UTF-16. (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[decorate](hterm_terminal.md):
Take over the given DIV for use as the terminal display. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[decorate](hterm_scrollport.md):
Turn a div into this hterm.ScrollPort. (in [..&#x2F;js&#x2F;hterm_scrollport.js](../js/hterm_scrollport.js))



###[deleteChars](hterm_terminal.md):
Forward-delete the specified number of characters starting at the cursor
position. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[deleteChars](hterm_screen.md):
Forward-delete one or more characters at the current cursor position.

Text to the right of the deleted characters is shifted left.  Only affects
characters on the same row as the cursor. (in [..&#x2F;js&#x2F;hterm_screen.js](../js/hterm_screen.js))



###[deleteLines](hterm_terminal.md):
VT command to delete lines at the current cursor row.

New rows are added to the bottom of scroll region to take their place.  New
rows are strictly there to take up space and have no content or style. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[dispatch](hterm_vt.md):
Dispatch to the function that handles a given CC1, ESC, or CSI or VT52 code. (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[drawBottomFold_](hterm_scrollport.md):
Ensure that the nodes below the bottom fold are as they should be.

If the selection start and&#x2F;or end nodes are below the visible range
of this hterm.ScrollPort then the dom will be adjusted so that they appear
after the bottom fold (the second x-fold element, aka this.bottomFold).

If not, the bottom fold will be the last element.

It is critical that this method does not move the selection nodes.  Doing
so would clear the current selection.  Instead, the rest of the DOM is
adjusted around them. (in [..&#x2F;js&#x2F;hterm_scrollport.js](../js/hterm_scrollport.js))



###[drawTopFold_](hterm_scrollport.md):
Ensure that the nodes above the top fold are as they should be.

If the selection start and&#x2F;or end nodes are above the visible range
of this hterm.ScrollPort then the dom will be adjusted so that they appear
before the top fold (the first x-fold element, aka this.topFold).

If not, the top fold will be the first element.

It is critical that this method does not move the selection nodes.  Doing
so would clear the current selection.  Instead, the rest of the DOM is
adjusted around them. (in [..&#x2F;js&#x2F;hterm_scrollport.js](../js/hterm_scrollport.js))



###[drawVisibleRows_](hterm_scrollport.md):
Ensure that the rows between the top and bottom folds are as they should be.

This method assumes that drawTopFold_() and drawBottomFold_() have already
run, and that they have left any visible selection row (selection start
or selection end) between the folds.

It recycles DOM nodes from the previous redraw where possible, but will ask
the rowSource to make new nodes if necessary.

It is critical that this method does not move the selection nodes.  Doing
so would clear the current selection.  Instead, the rest of the DOM is
adjusted around them. (in [..&#x2F;js&#x2F;hterm_scrollport.js](../js/hterm_scrollport.js))



###[encode](hterm_keyboard.md):
Encode a string according to the &#39;send-encoding&#39; preference. (in [..&#x2F;js&#x2F;hterm_keyboard.js](../js/hterm_keyboard.js))



###[encodeUTF8](hterm_vt.md):
Encode a UTF-16 string as UTF-8.

See also: http:&#x2F;&#x2F;en.wikipedia.org&#x2F;wiki&#x2F;UTF-16 (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[equals](hterm.md):
Test if another hterm.RowCol instance is equal to this one. (in [..&#x2F;js&#x2F;hterm.js](../js/hterm.js))



###[equals](hterm.md):
Test if another hterm.Size instance is equal to this one. (in [..&#x2F;js&#x2F;hterm.js](../js/hterm.js))



###[eraseAbove](hterm_terminal.md):
Erase all characters from the start of the screen to the current cursor
position, regardless of scroll region.

The cursor position is unchanged. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[eraseBelow](hterm_terminal.md):
Erase all characters from the current cursor position to the end of the
screen, regardless of scroll region.

The cursor position is unchanged. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[eraseLine](hterm_terminal.md):
Erase the current line.

The cursor position is unchanged. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[eraseToLeft](hterm_terminal.md):
Replace all characters to the left of the current cursor with the space
character.

TODO(rginda): This should probably *remove* the characters (not just replace
with a space) if there are no characters at or beyond the current cursor
position. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[eraseToRight](hterm_terminal.md):
Erase a given number of characters to the right of the cursor.

The cursor position is unchanged.

If the current background color is not the default background color this
will insert spaces rather than delete.  This is unfortunate because the
trailing space will affect text selection, but it&#39;s difficult to come up
with a way to style empty space that wouldn&#39;t trip up the hterm.Screen
code.

eraseToRight is ignored in the presence of a cursor overflow.  This deviates
from xterm, but agrees with gnome-terminal and konsole, xfce4-terminal.  See
crbug.com&#x2F;232390 for details. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[expandSelection](hterm_screen.md):
Expands selection to surround URLs. (in [..&#x2F;js&#x2F;hterm_screen.js](../js/hterm_screen.js))



###[fetchRowNode_](hterm_scrollport.md):
Fetch the row node for the given index.

This will return a node from the cache if possible, or will request one
from the RowProvider if not.

If a redraw_ is in progress the row will be added to the current cache. (in [..&#x2F;js&#x2F;hterm_scrollport.js](../js/hterm_scrollport.js))



###[fill](hterm_terminal.md):
Fill the terminal with a given character.

This methods does not respect the VT scroll region. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[findFirstChild](hterm_scrollport.md):
Given a list of DOM nodes and a container, return the DOM node that
is first according to a depth-first search.

Returns null if none of the children are found. (in [..&#x2F;js&#x2F;hterm_scrollport.js](../js/hterm_scrollport.js))



###[focus](hterm_terminal.md):
Focus the terminal. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[formFeed](hterm_terminal.md):
If autoCarriageReturn is set then newLine(), else lineFeed(). (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[forwardTabStop](hterm_terminal.md):
Move the cursor forward to the next tab stop, or to the last column
if no more tab stops are set. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[getBackgroundColor](hterm_terminal.md):
Return the current terminal background color.

Intended for use by other classes, so we don&#39;t have to expose the entire
prefs_ object. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[getBinding](hterm_keyboard_bindings.md):
Return the binding that is the best match for the given keyDown record,
or null if there is no match. (in [..&#x2F;js&#x2F;hterm_keyboard_bindings.js](../js/hterm_keyboard_bindings.js))



###[getBottomRowIndex](hterm_scrollport.md):
Return the row index of the last visible row.

This is based on the scroll position.  If a redraw_ is in progress this
returns the row that *should* be at the bottom. (in [..&#x2F;js&#x2F;hterm_scrollport.js](../js/hterm_scrollport.js))



###[getClientHeight](hterm.md):
Return decimal height for a given dom node. (in [..&#x2F;js&#x2F;hterm.js](../js/hterm.js))



###[getClientSize](hterm.md):
Return decimal { width, height } for a given dom node. (in [..&#x2F;js&#x2F;hterm.js](../js/hterm.js))



###[getClientWidth](hterm.md):
Return decimal width for a given dom node. (in [..&#x2F;js&#x2F;hterm.js](../js/hterm.js))



###[getCursorColor](hterm_terminal.md):
Return the current cursor color as a string. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[getCursorColumn](hterm_terminal.md):
Return the cursor column. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[getCursorRow](hterm_terminal.md):
Return the cursor row. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[getCursorShape](hterm_terminal.md):
Get the cursor shape (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[getDocument](hterm_terminal.md):
Return the HTML document that contains the terminal DOM nodes. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[getDocument](hterm_scrollport.md):
Return the document that holds the visible rows of this hterm.ScrollPort. (in [..&#x2F;js&#x2F;hterm_scrollport.js](../js/hterm_scrollport.js))



###[getFontFamily](hterm_terminal.md):
Get the current font family. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[getFontSize](hterm_scrollport.md):
Return the current font size of the ScrollPort. (in [..&#x2F;js&#x2F;hterm_scrollport.js](../js/hterm_scrollport.js))



###[getFontSize](hterm_terminal.md):
Get the current font size. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[getForegroundColor](hterm_terminal.md):
Return the current terminal foreground color.

Intended for use by other classes, so we don&#39;t have to expose the entire
prefs_ object. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[getHeight](hterm_screen.md):
Return the current number of rows in this screen. (in [..&#x2F;js&#x2F;hterm_screen.js](../js/hterm_screen.js))



###[getLineStartRow_](hterm_screen.md):
Finds first X-ROW of a line containing specified X-ROW.
Used to support line overflow. (in [..&#x2F;js&#x2F;hterm_screen.js](../js/hterm_screen.js))



###[getLineText_](hterm_screen.md):
Gets text of a line beginning with row.
Supports line overflow. (in [..&#x2F;js&#x2F;hterm_screen.js](../js/hterm_screen.js))



###[getNodeAndOffsetWithOverflow_](hterm_screen.md):
Returns the node and offset corresponding to position within line.
Supports line overflow. (in [..&#x2F;js&#x2F;hterm_screen.js](../js/hterm_screen.js))



###[getNodeAndOffsetWithinRow_](hterm_screen.md):
Returns the node and offset corresponding to position within row.
Does not support line overflow. (in [..&#x2F;js&#x2F;hterm_screen.js](../js/hterm_screen.js))



###[getPositionWithOverflow_](hterm_screen.md):
Returns position within line of character at offset within node.
Supports line overflow. (in [..&#x2F;js&#x2F;hterm_screen.js](../js/hterm_screen.js))



###[getPositionWithinRow_](hterm_screen.md):
Returns position within row of character at offset within node.
Does not support line overflow. (in [..&#x2F;js&#x2F;hterm_screen.js](../js/hterm_screen.js))



###[getPrefs](hterm_terminal.md):
Returns the preferences manager used for configuring this terminal. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[getRowCount](hterm_terminal.md):
Return the total number of rows in the addressable screen and in the
scrollback buffer of this terminal.

This is a method from the RowProvider interface.  The ScrollPort uses
it to compute the size of the scrollbar. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[getRowNode](hterm_terminal.md):
Return the HTML Element for a given row index.

This is a method from the RowProvider interface.  The ScrollPort uses
it to fetch rows on demand as they are scrolled into view.

TODO(rginda): Consider saving scrollback rows as (HTML source, text content)
pairs to conserve memory. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[getRowText](hterm_terminal.md):
Return the text content for a given row.

This is a method from the RowProvider interface.  The ScrollPort uses
it to fetch text content on demand when the user attempts to copy their
selection to the clipboard. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[getRowsText](hterm_terminal.md):
Return the text content for a given range of rows.

This is a method from the RowProvider interface.  The ScrollPort uses
it to fetch text content on demand when the user attempts to copy their
selection to the clipboard. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[getScreenHeight](hterm_scrollport.md):
Get the usable height of the scrollport screen. (in [..&#x2F;js&#x2F;hterm_scrollport.js](../js/hterm_scrollport.js))



###[getScreenNode](hterm_scrollport.md):
Returns the x-screen element that holds the rows of this hterm.ScrollPort. (in [..&#x2F;js&#x2F;hterm_scrollport.js](../js/hterm_scrollport.js))



###[getScreenSize](hterm_scrollport.md):
Get the usable size of the scrollport screen.

The width will not include the scrollbar width. (in [..&#x2F;js&#x2F;hterm_scrollport.js](../js/hterm_scrollport.js))



###[getScreenWidth](hterm_scrollport.md):
Get the usable width of the scrollport screen.

This the widget width minus scrollbar width. (in [..&#x2F;js&#x2F;hterm_scrollport.js](../js/hterm_scrollport.js))



###[getScrollMax_](hterm_scrollport.md):
Return the maximum scroll position in pixels. (in [..&#x2F;js&#x2F;hterm_scrollport.js](../js/hterm_scrollport.js))



###[getSize](hterm_screen.md):
Return the screen size as an hterm.Size object. (in [..&#x2F;js&#x2F;hterm_screen.js](../js/hterm_screen.js))



###[getTopRowIndex](hterm_scrollport.md):
Return the row index of the first visible row.

This is based on the scroll position.  If a redraw_ is in progress this
returns the row that *should* be at the top. (in [..&#x2F;js&#x2F;hterm_scrollport.js](../js/hterm_scrollport.js))



###[getVTScrollBottom](hterm_terminal.md):
Return the bottom row index according to the VT.

This will return the height of the terminal unless the it has been told to
restrict scrolling to some higher row.  It is used for some VT cursor
positioning and scrolling commands. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[getVTScrollTop](hterm_terminal.md):
Return the top row index according to the VT.

This will return 0 unless the terminal has been told to restrict scrolling
to some lower row.  It is used for some VT cursor positioning and scrolling
commands. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[getWidth](hterm_screen.md):
Return the current number of columns in this screen. (in [..&#x2F;js&#x2F;hterm_screen.js](../js/hterm_screen.js))



###[getXRowAncestor_](hterm_screen.md):
Returns X-ROW that is ancestor of the node. (in [..&#x2F;js&#x2F;hterm_screen.js](../js/hterm_screen.js))



###[getZoomFactor](hterm_terminal.md):
Return the current browser zoom factor applied to the terminal. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[handlePasteTargetTextInput_](hterm_scrollport.md):
Handles a textInput event on the paste target. Stops this from
propagating as we want this to be handled in the onPaste_ method. (in [..&#x2F;js&#x2F;hterm_scrollport.js](../js/hterm_scrollport.js))



###[iarg](hterm_vt.md):
Get an argument as an integer. (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[ignore](hterm_vt.md):
Function shared by control characters and escape sequences that are
ignored. (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[insertLines](hterm_terminal.md):
VT command to insert lines at the current cursor row.

This respects the current scroll region.  Rows pushed off the bottom are
lost (they won&#39;t show up in the scrollback buffer). (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[insertRow](hterm_screen.md):
Insert a row at the specified column of the screen. (in [..&#x2F;js&#x2F;hterm_screen.js](../js/hterm_screen.js))



###[insertRows](hterm_screen.md):
Insert rows at the specified column of the screen. (in [..&#x2F;js&#x2F;hterm_screen.js](../js/hterm_screen.js))



###[insertSpace](hterm_terminal.md):
Inserts the given number of spaces at the current cursor position.

The cursor position is not changed. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[insertString](hterm_screen.md):
Insert a string at the current character position using the current
text attributes.

You must call maybeClipCurrentRow() after in order to clip overflowed
text and clamp the cursor.

It is also up to the caller to properly maintain the line overflow state
using hterm.Screen..commitLineOverflow(). (in [..&#x2F;js&#x2F;hterm_screen.js](../js/hterm_screen.js))



###[installKeyboard](hterm_terminal.md):
Install the keyboard handler for this terminal.

This will prevent the browser from seeing any keystrokes sent to the
terminal. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[installKeyboard](hterm_keyboard.md):
Capture keyboard events sent to the associated element.

This enables the keyboard.  Captured events are consumed by this class
and will not perform their default action or bubble to other elements.

Passing a null element will uninstall the keyboard handlers. (in [..&#x2F;js&#x2F;hterm_keyboard.js](../js/hterm_keyboard.js))



###[interpret](hterm_terminal.md):
Interpret a sequence of characters.

Incomplete escape sequences are buffered until the next call. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[interpret](hterm_vt.md):
Interpret a string of characters, displaying the results on the associated
terminal object.

The buffer will be decoded according to the &#39;receive-encoding&#39; preference. (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[invalidate](hterm_scrollport.md):
Inform the ScrollPort that the root DOM nodes for some or all of the visible
rows are no longer valid.

Specifically, this should be called if this.rowProvider_.getRowNode() now
returns an entirely different node than it did before.  It does not
need to be called if the content of a row node is the only thing that
changed.

This skips some of the overhead of a full redraw, but should not be used
in cases where the scrollport has been scrolled, or when the row count has
changed. (in [..&#x2F;js&#x2F;hterm_scrollport.js](../js/hterm_scrollport.js))



###[invalidateCursorPosition](hterm_screen.md):
Invalidate the current cursor position.

This sets this.cursorPosition to (0, 0) and clears out some internal
data.

Attempting to insert or overwrite text while the cursor position is invalid
will raise an obscure exception. (in [..&#x2F;js&#x2F;hterm_screen.js](../js/hterm_screen.js))



###[isComplete](hterm_vt.md):
Return true if the buffer is empty, or the position is past the end. (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[isPrimaryScreen](hterm_terminal.md):
Returns true if the current screen is the primary screen, false otherwise. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[lineFeed](hterm_terminal.md):
Like newLine(), except maintain the cursor column. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[loadCannedData](hterm_vt_canned_tests.md):
Load canned data using XMLHttpRequest.

If the data fails to load the test case will fail. (in [..&#x2F;js&#x2F;hterm_vt_canned_tests.js](../js/hterm_vt_canned_tests.js))



###[matchKeyDown](hterm_keyboard_keypattern.md):
Return true if the given keyDown object is a match for this key pattern. (in [..&#x2F;js&#x2F;hterm_keyboard_keypattern.js](../js/hterm_keyboard_keypattern.js))



###[matchKeyPattern](hterm_keyboard_keypattern.md):
Return true if the given hterm.Keyboard.KeyPattern is exactly the same as
this one. (in [..&#x2F;js&#x2F;hterm_keyboard_keypattern.js](../js/hterm_keyboard_keypattern.js))



###[match_](hterm_keyboard_keypattern.md):
Private method used to match this key pattern against other key patterns
or key down events. (in [..&#x2F;js&#x2F;hterm_keyboard_keypattern.js](../js/hterm_keyboard_keypattern.js))



###[maybeClipCurrentRow](hterm_screen.md):
Ensure that text is clipped and the cursor is clamped to the column count. (in [..&#x2F;js&#x2F;hterm_screen.js](../js/hterm_screen.js))



###[measureCharacterSize](hterm_scrollport.md):
Measure the size of a single character in pixels. (in [..&#x2F;js&#x2F;hterm_scrollport.js](../js/hterm_scrollport.js))



###[move](hterm.md):
Adjust the row and column of this record. (in [..&#x2F;js&#x2F;hterm.js](../js/hterm.js))



###[moveRows_](hterm_terminal.md):
Relocate rows from one part of the addressable screen to another.

This is used to recycle rows during VT scrolls (those which are driven
by VT commands, rather than by the user manipulating the scrollbar.)

In this case, the blank lines scrolled into the scroll region are made of
the nodes we scrolled off.  These have their rowIndex properties carefully
renumbered so as not to confuse the ScrollPort. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[newLine](hterm_terminal.md):
Process a &#39;\n&#39; character.

If the cursor is on the final row of the terminal this will append a new
blank row to the screen and scroll the topmost row into the scrollback
buffer.

Otherwise, this moves the cursor to column zero of the next row. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[onAltNum_](hterm_keyboard_keymap.md):
Either pass Alt-1..9 to the browser or send them to the host. (in [..&#x2F;js&#x2F;hterm_keyboard_keymap.js](../js/hterm_keyboard_keymap.js))



###[onBodyKeyDown_](hterm_scrollport.md):
Focuses on the paste target on a ctrl-v keydown event, as in
FF a content editable element must be focused before the paste event. (in [..&#x2F;js&#x2F;hterm_scrollport.js](../js/hterm_scrollport.js))



###[onClear_](hterm_keyboard_keymap.md):
Clear the primary&#x2F;alternate screens and the scrollback buffer. (in [..&#x2F;js&#x2F;hterm_keyboard_keymap.js](../js/hterm_keyboard_keymap.js))



###[onClose](hterm_frame.md):
Clients may override this. (in [..&#x2F;js&#x2F;hterm_frame.js](../js/hterm_frame.js))



###[onCloseClicked_](hterm_frame.md):
User clicked the close button on the frame decoration. (in [..&#x2F;js&#x2F;hterm_frame.js](../js/hterm_frame.js))



###[onCopy](hterm_scrollport.md):
Clients can override this if they want to hear copy events.

Clients may call event.preventDefault() if they want to keep the scrollport
from also handling the events. (in [..&#x2F;js&#x2F;hterm_scrollport.js](../js/hterm_scrollport.js))



###[onCopy_](hterm_terminal.md):
React when the user tries to copy from the scrollPort. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[onCopy_](hterm_scrollport.md):
Handler for copy-to-clipboard events.

If some or all of the selected rows are off screen we may need to fill in
the rows between selection start and selection end.  This handler determines
if we&#39;re missing some of the selected text, and if so populates one or both
of the &quot;select bags&quot; with the missing text. (in [..&#x2F;js&#x2F;hterm_scrollport.js](../js/hterm_scrollport.js))



###[onCtrlC_](hterm_keyboard_keymap.md):
Either send a ^C or interpret the keystroke as a copy command. (in [..&#x2F;js&#x2F;hterm_keyboard_keymap.js](../js/hterm_keyboard_keymap.js))



###[onCtrlN_](hterm_keyboard_keymap.md):
Either send a ^N or open a new window to the same location. (in [..&#x2F;js&#x2F;hterm_keyboard_keymap.js](../js/hterm_keyboard_keymap.js))



###[onCtrlNum_](hterm_keyboard_keymap.md):
Either pass Ctrl-1..9 to the browser or send them to the host.

Note that Ctrl-1 and Ctrl-9 don&#39;t actually have special sequences mapped
to them in xterm or gnome-terminal.  The range is really Ctrl-2..8, but
we handle 1..9 since Chrome treats the whole range special. (in [..&#x2F;js&#x2F;hterm_keyboard_keymap.js](../js/hterm_keyboard_keymap.js))



###[onCtrlV_](hterm_keyboard_keymap.md):
Either send a ^V or allow the browser to interpret the keystroke as a paste
command.

The default behavior is to paste if the user presses Ctrl-Shift-V, and send
a ^V if the user presses Ctrl-V. This can be flipped with the
&#39;ctrl-v-paste&#39; preference. (in [..&#x2F;js&#x2F;hterm_keyboard_keymap.js](../js/hterm_keyboard_keymap.js))



###[onCursorBlink_](hterm_terminal.md):
Service the cursor blink timeout. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[onFocusChange_](hterm_terminal.md):
React when focus changes. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[onKeyDel_](hterm_keyboard_keymap.md):
Either send a true DEL, or sub in meta-backspace.

On Chrome OS, if we know the alt key is down, but we get a DEL event that
claims that the alt key is not pressed, we know the DEL was a synthetic
one from a user that hit alt-backspace. Based on a user pref, we can sub
in meta-backspace in this case. (in [..&#x2F;js&#x2F;hterm_keyboard_keymap.js](../js/hterm_keyboard_keymap.js))



###[onKeyDown_](hterm_keyboard.md):
Handle onKeyDown events. (in [..&#x2F;js&#x2F;hterm_keyboard.js](../js/hterm_keyboard.js))



###[onKeyEnd_](hterm_keyboard_keymap.md):
Either scroll the scrollback buffer or send a key sequence. (in [..&#x2F;js&#x2F;hterm_keyboard_keymap.js](../js/hterm_keyboard_keymap.js))



###[onKeyHome_](hterm_keyboard_keymap.md):
Either scroll the scrollback buffer or send a key sequence. (in [..&#x2F;js&#x2F;hterm_keyboard_keymap.js](../js/hterm_keyboard_keymap.js))



###[onKeyInsert_](hterm_keyboard_keymap.md):
Either allow the paste or send a key sequence. (in [..&#x2F;js&#x2F;hterm_keyboard_keymap.js](../js/hterm_keyboard_keymap.js))



###[onKeyPageDown_](hterm_keyboard_keymap.md):
Either scroll the scrollback buffer or send a key sequence. (in [..&#x2F;js&#x2F;hterm_keyboard_keymap.js](../js/hterm_keyboard_keymap.js))



###[onKeyPageUp_](hterm_keyboard_keymap.md):
Either scroll the scrollback buffer or send a key sequence. (in [..&#x2F;js&#x2F;hterm_keyboard_keymap.js](../js/hterm_keyboard_keymap.js))



###[onKeyPress_](hterm_keyboard.md):
Handle onKeyPress events. (in [..&#x2F;js&#x2F;hterm_keyboard.js](../js/hterm_keyboard.js))



###[onLoad](hterm_frame.md):
Clients may override this. (in [..&#x2F;js&#x2F;hterm_frame.js](../js/hterm_frame.js))



###[onLoad_](hterm_frame.md):
Handle iframe onLoad event. (in [..&#x2F;js&#x2F;hterm_frame.js](../js/hterm_frame.js))



###[onMessage](hterm_frame.md):
Clients could override this, I guess.

It doesn&#39;t support multiple listeners, but I&#39;m not sure that would make sense
here.  It&#39;s probably better to speak directly to our parents. (in [..&#x2F;js&#x2F;hterm_frame.js](../js/hterm_frame.js))



###[onMessage_](hterm_frame.md):
Handle messages from the iframe. (in [..&#x2F;js&#x2F;hterm_frame.js](../js/hterm_frame.js))



###[onMetaC_](hterm_keyboard_keymap.md):
Either send a Meta-C or allow the browser to interpret the keystroke as a
copy command.

If there is no selection, or if the user presses Meta-Shift-C, then we&#39;ll
transmit an &#39;\x1b&#39; (if metaSendsEscape is on) followed by &#39;c&#39; or &#39;C&#39;.

If there is a selection, we defer to the browser.  In this case we clear out
the selection so the user knows we heard them, and also to give them a
chance to send a Meta-C by just hitting the key again. (in [..&#x2F;js&#x2F;hterm_keyboard_keymap.js](../js/hterm_keyboard_keymap.js))



###[onMetaN_](hterm_keyboard_keymap.md):
Either the default action or open a new window to the same location. (in [..&#x2F;js&#x2F;hterm_keyboard_keymap.js](../js/hterm_keyboard_keymap.js))



###[onMetaNum_](hterm_keyboard_keymap.md):
Either pass Meta-1..9 to the browser or send them to the host. (in [..&#x2F;js&#x2F;hterm_keyboard_keymap.js](../js/hterm_keyboard_keymap.js))



###[onMetaV_](hterm_keyboard_keymap.md):
Either PASS or DEFAULT Meta-V, depending on preference.

Always PASS Meta-Shift-V to allow browser to interpret the keystroke as
a paste command. (in [..&#x2F;js&#x2F;hterm_keyboard_keymap.js](../js/hterm_keyboard_keymap.js))



###[onMouse](hterm_terminal.md):
Clients should override this if they care to know about mouse events.

The event parameter will be a normal DOM mouse click event with additional
&#39;terminalRow&#39; and &#39;terminalColumn&#39; properties. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[onMouse_](hterm_terminal.md):
Add the terminalRow and terminalColumn properties to mouse events and
then forward on to onMouse().

The terminalRow and terminalColumn properties contain the (row, column)
coordinates for the mouse event. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[onPaste_](hterm_scrollport.md):
Handle a paste event on the the ScrollPort&#39;s screen element. (in [..&#x2F;js&#x2F;hterm_scrollport.js](../js/hterm_scrollport.js))



###[onPaste_](hterm_terminal.md):
React when text is pasted into the scrollPort. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[onPlusMinusZero_](hterm_keyboard_keymap.md):
Handle font zooming.

The browser&#39;s built-in zoom has a bit of an issue at certain zoom levels.
At some magnifications, the measured height of a row of text differs from
the height that was explicitly set.

We override the browser zoom keys to change the ScrollPort&#39;s font size to
avoid the issue. (in [..&#x2F;js&#x2F;hterm_keyboard_keymap.js](../js/hterm_keyboard_keymap.js))



###[onResize_](hterm_terminal.md):
React when the ScrollPort is resized.

Note: This function should not directly contain code that alters the internal
state of the terminal.  That kind of code belongs in realizeWidth or
realizeHeight, so that it can be executed synchronously in the case of a
programmatic width change. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[onResize_](hterm_scrollport.md):
Handler for resize events.

The browser will resize us such that the top row stays at the top, but we
prefer to the bottom row to stay at the bottom. (in [..&#x2F;js&#x2F;hterm_scrollport.js](../js/hterm_scrollport.js))



###[onScrollWheel](hterm_scrollport.md):
Clients can override this if they want to hear scrollwheel events.

Clients may call event.preventDefault() if they want to keep the scrollport
from also handling the events. (in [..&#x2F;js&#x2F;hterm_scrollport.js](../js/hterm_scrollport.js))



###[onScrollWheel_](hterm_scrollport.md):
Handler for scroll-wheel events.

The onScrollWheel event fires when the user moves their scrollwheel over this
hterm.ScrollPort.  Because the frontmost element in the hterm.ScrollPort is
a fixed position DIV, the scroll wheel does nothing by default.  Instead, we
have to handle it manually. (in [..&#x2F;js&#x2F;hterm_scrollport.js](../js/hterm_scrollport.js))



###[onScroll_](hterm_scrollport.md):
Handler for scroll events.

The onScroll event fires when scrollArea&#39;s scrollTop property changes.  This
may be due to the user manually move the scrollbar, or a programmatic change. (in [..&#x2F;js&#x2F;hterm_scrollport.js](../js/hterm_scrollport.js))



###[onScroll_](hterm_terminal.md):
React when the ScrollPort is scrolled. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[onTerminalMouse_](hterm_vt.md):
Handle terminal mouse events.

See the &quot;Mouse Tracking&quot; section of [xterm]. (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[onTerminalReady](hterm_terminal.md):
Clients should override this to be notified when the terminal is ready
for use.

The terminal initialization is asynchronous, and shouldn&#39;t be used before
this method is called. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[onTerminalResize](hterm_terminal_io.md):
Called when terminal size is changed.

Clients should override this to receive notification of resize. (in [..&#x2F;js&#x2F;hterm_terminal_io.js](../js/hterm_terminal_io.js))



###[onTextInput_](hterm_keyboard.md):
Handle onTextInput events.

We&#39;re not actually supposed to get these, but we do on the Mac in the case
where a third party app sends synthetic keystrokes to Chrome. (in [..&#x2F;js&#x2F;hterm_keyboard.js](../js/hterm_keyboard.js))



###[onVTKeystroke](hterm_terminal_io.md):
Called when a terminal keystroke is detected.

Clients should override this to receive notification of keystrokes.

The keystroke data will be encoded according to the &#39;send-encoding&#39;
preference. (in [..&#x2F;js&#x2F;hterm_terminal_io.js](../js/hterm_terminal_io.js))



###[onVTKeystroke](hterm_terminal.md):
Invoked by hterm.Terminal.Keyboard when a VT keystroke is detected. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[overwriteString](hterm_screen.md):
Overwrite the text at the current cursor position.

You must call maybeClipCurrentRow() after in order to clip overflowed
text and clamp the cursor.

It is also up to the caller to properly maintain the line overflow state
using hterm.Screen..commitLineOverflow(). (in [..&#x2F;js&#x2F;hterm_screen.js](../js/hterm_screen.js))



###[parseCSI_](hterm_vt.md):
Parse a Control Sequence Introducer code and dispatch it.

See [CSI] for some useful information about these codes. (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[parseUnknown_](hterm_vt.md):
The default parse function.

This will scan the string for the first 1-byte control character (C0&#x2F;C1
characters from [CTRL]).  Any plain text coming before the code will be
printed to the terminal, then the control character will be dispatched. (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[parseUntilStringTerminator_](hterm_vt.md):
Skip over the string until the next String Terminator (ST, &#39;ESC \&#39;) or
Bell (BEL, &#39;\x07&#39;).

The string is accumulated in parseState.args[0].  Make sure to reset the
arguments (with parseState.resetArguments) before starting the parse.

You can detect that parsing in complete by checking that the parse
function has changed back to the default parse function.

If we encounter more than maxStringSequence characters, we send back
the unterminated sequence to be re-parsed with the default parser function. (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[paste](hterm_terminal.md):
Paste from the system clipboard to the terminal. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[pasteFromClipboard](hterm.md):
Paste the system clipboard into the element with focus. (in [..&#x2F;js&#x2F;hterm.js](../js/hterm.js))



###[peekChar](hterm_vt.md):
Return the next single character in the buffer without affecting the parse
position. (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[peekRemainingBuf](hterm_vt.md):
Return the remaining portion of the buffer without affecting the parse
position. (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[pop](hterm_terminal_io.md):
Restore the Terminal&#39;s previous IO object. (in [..&#x2F;js&#x2F;hterm_terminal_io.js](../js/hterm_terminal_io.js))



###[popRow](hterm_screen.md):
Remove the last row from the screen and return it. (in [..&#x2F;js&#x2F;hterm_screen.js](../js/hterm_screen.js))



###[popRows](hterm_screen.md):
Remove rows from the bottom of the screen and return them as an array. (in [..&#x2F;js&#x2F;hterm_screen.js](../js/hterm_screen.js))



###[postMessage](hterm_frame.md):
Send a message to the iframe. (in [..&#x2F;js&#x2F;hterm_frame.js](../js/hterm_frame.js))



###[postamble](hterm_vt_tests.md):
Ensure that blink is off after the test so we don&#39;t have runaway timeouts.

Called after each test case in this suite. (in [..&#x2F;js&#x2F;hterm_vt_tests.js](../js/hterm_vt_tests.js))



###[postamble](hterm_vt_canned_tests.md):
Ensure that blink is off after the test so we don&#39;t have runaway timeouts.

Called after each test case in this suite. (in [..&#x2F;js&#x2F;hterm_vt_canned_tests.js](../js/hterm_vt_canned_tests.js))



###[postamble](hterm_terminal_tests.md):
Restore any mocked out objects.

Called after each test case in this suite. (in [..&#x2F;js&#x2F;hterm_terminal_tests.js](../js/hterm_terminal_tests.js))



###[preamble](hterm_terminal_tests.md):
Clear out the current document and create a new hterm.Terminal object for
testing.

Called before each test case in this suite. (in [..&#x2F;js&#x2F;hterm_terminal_tests.js](../js/hterm_terminal_tests.js))



###[preamble](hterm_scrollport_tests.md):
Ensure the selection is collapsed, row caching is on, and we&#39;re at the
top of the scroll port. (in [..&#x2F;js&#x2F;hterm_scrollport_tests.js](../js/hterm_scrollport_tests.js))



###[preamble](hterm_screen_tests.md):
Clear out the current document and create a new hterm.Screen object for
testing.

Called before each test case in this suite. (in [..&#x2F;js&#x2F;hterm_screen_tests.js](../js/hterm_screen_tests.js))



###[preamble](hterm_vt_tests.md):
Clear out the current document and create a new hterm.Terminal object for
testing.

Called before each test case in this suite. (in [..&#x2F;js&#x2F;hterm_vt_tests.js](../js/hterm_vt_tests.js))



###[preamble](hterm_vt_canned_tests.md):
Clear out the current document and create a new hterm.Terminal object for
testing.

Called before each test case in this suite. (in [..&#x2F;js&#x2F;hterm_vt_canned_tests.js](../js/hterm_vt_canned_tests.js))



###[preventChromeAppNonCtrlShiftDefault_](hterm_keyboard.md):
Prevent default handling for non-ctrl-shifted event.

When combined with Chrome permission &#39;app.window.fullscreen.overrideEsc&#39;,
and called for both key down and key up events,
the ESC key remains usable within fullscreen Chrome app windows. (in [..&#x2F;js&#x2F;hterm_keyboard.js](../js/hterm_keyboard.js))



###[print](hterm_terminal.md):
Print a string to the terminal.

This respects the current insert and wraparound modes.  It will add new lines
to the end of the terminal, scrolling off the top into the scrollback buffer
if necessary.

The string is *not* parsed for escape codes.  Use the interpret() method if
that&#39;s what you&#39;re after. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[publish](hterm_pubsub.md):
Publish a message about a subject.

Subscribers (and the optional final callback) are invoked asynchronously.
This method will return before anyone is actually notified. (in [..&#x2F;js&#x2F;hterm_pubsub.js](../js/hterm_pubsub.js))



###[push](hterm_terminal_io.md):
Create a new hterm.Terminal.IO instance and make it active on the Terminal
object associated with this instance.

This is used to pass control of the terminal IO off to a subcommand.  The
IO.pop() method can be used to restore control when the subcommand completes. (in [..&#x2F;js&#x2F;hterm_terminal_io.js](../js/hterm_terminal_io.js))



###[pushRow](hterm_screen.md):
Insert a row at the bottom of the screen. (in [..&#x2F;js&#x2F;hterm_screen.js](../js/hterm_screen.js))



###[pushRows](hterm_screen.md):
Insert rows at the bottom of the screen. (in [..&#x2F;js&#x2F;hterm_screen.js](../js/hterm_screen.js))



###[realizeHeight_](hterm_terminal.md):
Deal with terminal height changes.

This function does what needs to be done when the terminal height changes
out from under us.  It happens here rather than in onResize_() because this
code may need to run synchronously to handle programmatic changes of
terminal height.

Relying on the browser to send us an async resize event means we may not be
in the correct state yet when the next escape sequence hits. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[realizeSize_](hterm_terminal.md):
Deal with terminal size changes. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[realizeWidth_](hterm_terminal.md):
Deal with terminal width changes.

This function does what needs to be done when the terminal width changes
out from under us.  It happens here rather than in onResize_() because this
code may need to run synchronously to handle programmatic changes of
terminal width.

Relying on the browser to send us an async resize event means we may not be
in the correct state yet when the next escape sequence hits. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[redraw_](hterm_scrollport.md):
Redraw the current hterm.ScrollPort based on the current scrollbar position.

When redrawing, we are careful to make sure that the rows that start or end
the current selection are not touched in any way.  Doing so would disturb
the selection, and cleaning up after that would cause flashes at best and
incorrect selection at worst.  Instead, we modify the DOM around these nodes.
We even stash the selection start&#x2F;end outside of the visible area if
they are not supposed to be visible in the hterm.ScrollPort. (in [..&#x2F;js&#x2F;hterm_scrollport.js](../js/hterm_scrollport.js))



###[removeRow](hterm_screen.md):
Remove a last row from the specified column of the screen and return it. (in [..&#x2F;js&#x2F;hterm_screen.js](../js/hterm_screen.js))



###[removeRows](hterm_screen.md):
Remove rows from the bottom of the screen and return them as an array. (in [..&#x2F;js&#x2F;hterm_screen.js](../js/hterm_screen.js))



###[renumberRows_](hterm_terminal.md):
Renumber the rowIndex property of the given range of rows.

The start and end indicies are relative to the screen, not the scrollback.
Rows in the scrollback buffer cannot be renumbered.  Since they are not
addressable (you can&#39;t delete them, scroll them, etc), you should have
no need to renumber scrollback rows. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[reset](hterm_vt_character_map.md):
 (in [..&#x2F;js&#x2F;hterm_vt_character_map.js](../js/hterm_vt_character_map.js))



###[reset](hterm_keyboard_keymap.md):
Set up the default state for this keymap. (in [..&#x2F;js&#x2F;hterm_keyboard_keymap.js](../js/hterm_keyboard_keymap.js))



###[reset](hterm_vt.md):
Reset the parser function, buffer, and position. (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[reset](hterm_terminal.md):
Full terminal reset. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[resetArguments](hterm_vt.md):
Reset the arguments list only. (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[resetBuf](hterm_vt.md):
Reset the buffer and position only. (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[resetCache](hterm_scrollport.md):
Clear out any cached rowNodes. (in [..&#x2F;js&#x2F;hterm_scrollport.js](../js/hterm_scrollport.js))



###[resetParseFunction](hterm_vt.md):
Reset the parser function only. (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[resetSelectBags_](hterm_scrollport.md):
Empty out both select bags and remove them from the document.

These nodes hold the text between the start and end of the selection
when that text is otherwise off screen.  They are filled out in the
onCopy_ event. (in [..&#x2F;js&#x2F;hterm_scrollport.js](../js/hterm_scrollport.js))



###[resize](hterm.md):
Adjust the width and height of this record. (in [..&#x2F;js&#x2F;hterm.js](../js/hterm.js))



###[resize](hterm_scrollport.md):
Reset dimensions and visible row count to account for a change in the
dimensions of the &#39;x-screen&#39;. (in [..&#x2F;js&#x2F;hterm_scrollport.js](../js/hterm_scrollport.js))



###[restoreCursor](hterm_terminal.md):
Restore a previously saved cursor position. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[restyleCursor_](hterm_terminal.md):
Adjusts the style of this.cursorNode_ according to the current cursor shape
and character cell dimensions. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[reverseLineFeed](hterm_terminal.md):
Move the cursor up one row, possibly inserting a blank line.

The cursor column is not changed. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[ringBell](hterm_terminal.md):
Ring the terminal bell.

This will not play the bell audio more than once per second. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[runCommandClass](hterm_terminal.md):
Create a new instance of a terminal command and run it with a given
argument string. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[saveCursor](hterm_terminal.md):
Return a copy of the current cursor position. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[scheduleRedraw](hterm_scrollport.md):
Schedule a redraw to happen asynchronously.

If this method is called multiple times before the redraw has a chance to
run only one redraw occurs. (in [..&#x2F;js&#x2F;hterm_scrollport.js](../js/hterm_scrollport.js))



###[scheduleRedraw_](hterm_terminal.md):
Request that the ScrollPort redraw itself soon.

The redraw will happen asynchronously, soon after the call stack winds down.
Multiple calls will be coalesced into a single redraw. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[scheduleScrollDown_](hterm_terminal.md):
Request that the ScrollPort be scrolled to the bottom.

The scroll will happen asynchronously, soon after the call stack winds down.
Multiple calls will be coalesced into a single scroll.

This affects the scrollbar position of the ScrollPort, and has nothing to
do with the VT scroll commands. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[scheduleSyncCursorPosition_](hterm_terminal.md):
Synchronizes the visible cursor with the current cursor coordinates.

The sync will happen asynchronously, soon after the call stack winds down.
Multiple calls will be coalesced into a single sync. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[scrollEnd](hterm_terminal.md):
Scroll the terminal to the end. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[scrollHome](hterm_terminal.md):
Scroll the terminal to the top of the scrollback buffer. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[scrollPageDown](hterm_terminal.md):
Scroll the terminal one page down (minus one line) relative to the current
position. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[scrollPageDown](hterm_parser_identifiers.md):
Scroll the terminal one page down. (in [..&#x2F;js&#x2F;hterm_parser_identifiers.js](../js/hterm_parser_identifiers.js))



###[scrollPageUp](hterm_terminal.md):
Scroll the terminal one page up (minus one line) relative to the current
position. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[scrollPageUp](hterm_parser_identifiers.md):
Scroll the terminal one page up. (in [..&#x2F;js&#x2F;hterm_parser_identifiers.js](../js/hterm_parser_identifiers.js))



###[scrollRowToBottom](hterm_scrollport.md):
Scroll the given rowIndex to the bottom of the hterm.ScrollPort. (in [..&#x2F;js&#x2F;hterm_scrollport.js](../js/hterm_scrollport.js))



###[scrollRowToTop](hterm_scrollport.md):
Scroll the given rowIndex to the top of the hterm.ScrollPort. (in [..&#x2F;js&#x2F;hterm_scrollport.js](../js/hterm_scrollport.js))



###[scrollToBottom](hterm_parser_identifiers.md):
Scroll the terminal to the bottom. (in [..&#x2F;js&#x2F;hterm_parser_identifiers.js](../js/hterm_parser_identifiers.js))



###[scrollToTop](hterm_parser_identifiers.md):
Scroll the terminal to the top. (in [..&#x2F;js&#x2F;hterm_parser_identifiers.js](../js/hterm_parser_identifiers.js))



###[selectAll](hterm_scrollport.md):
Select all rows in the viewport. (in [..&#x2F;js&#x2F;hterm_scrollport.js](../js/hterm_scrollport.js))



###[sendString](hterm_terminal_io.md):
Called when data needs to be sent to the current command.

Clients should override this to receive notification of pending data. (in [..&#x2F;js&#x2F;hterm_terminal_io.js](../js/hterm_terminal_io.js))



###[sendTerminalInfo_](hterm_frame.md):
Sends the terminal-info message to the iframe. (in [..&#x2F;js&#x2F;hterm_frame.js](../js/hterm_frame.js))



###[setANSIMode](hterm_vt.md):
Set one of the ANSI defined terminal mode bits.

Invoked in response to SM&#x2F;RM.

Expected values for code:
  2 - Keyboard Action Mode (AM).  Will not implement.
  4 - Insert Mode (IRM).
  12 - Send&#x2F;receive (SRM).  Will not implement.
  20 - Automatic Newline (LNM).

Unexpected and unimplemented values are silently ignored. (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[setAbsoluteCursorRow](hterm_terminal.md):
Set the cursor row.

The cursor row is relative to the scroll region if the terminal has
&#39;origin mode&#39; enabled, or relative to the addressable screen otherwise. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[setAlternateMode](hterm_terminal.md):
Selects between the primary and alternate screens.

If alternate mode is on, the alternate screen is active.  Otherwise the
primary screen is active.

Swapping screens has no effect on the scrollback buffer.

Each screen maintains its own cursor position.

Defaults to off. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[setAutoCarriageReturn](hterm_terminal.md):
Set the auto carriage return bit.

If auto carriage return is on then a formfeed character is interpreted
as a newline, otherwise it&#39;s the same as a linefeed.  The difference boils
down to whether or not the cursor column is reset. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[setBackgroundColor](hterm_terminal.md):
Set the background color.

If you want this setting to persist, set it through prefs_, rather than
with this method. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[setBracketedPaste](hterm_terminal.md):
Enable or disable bracketed paste mode. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[setColumnCount](hterm_screen.md):
Set the maximum number of columns per row. (in [..&#x2F;js&#x2F;hterm_screen.js](../js/hterm_screen.js))



###[setCursorBlink](hterm_terminal.md):
Set the cursor-blink mode bit.

If cursor-blink is on, the cursor will blink when it is visible.  Otherwise
a visible cursor does not blink.

You should make sure to turn blinking off if you&#39;re going to dispose of a
terminal, otherwise you&#39;ll leak a timeout.

Defaults to on. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[setCursorColor](hterm_terminal.md):
Set the color for the cursor.

If you want this setting to persist, set it through prefs_, rather than
with this method. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[setCursorColumn](hterm_terminal.md):
Set the cursor column. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[setCursorPosition](hterm_terminal.md):
Set the cursor position.

The cursor row is relative to the scroll region if the terminal has
&#39;origin mode&#39; enabled, or relative to the addressable screen otherwise. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[setCursorPosition](hterm_screen.md):
Relocate the cursor to a give row and column. (in [..&#x2F;js&#x2F;hterm_screen.js](../js/hterm_screen.js))



###[setCursorShape](hterm_terminal.md):
Sets the cursor shape (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[setCursorVisible](hterm_terminal.md):
Set the cursor-visible mode bit.

If cursor-visible is on, the cursor will be visible.  Otherwise it will not.

Defaults to on. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[setDECMode](hterm_vt.md):
Set or reset one of the DEC Private modes.

Invoked in response to DECSET&#x2F;DECRST.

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
     9 - [!] Send Mouse X &amp; Y on button press.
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
  1000 - Send Mouse X &amp; Y on button press and release.  (MOUSE_REPORT_CLICK)
  1001 - [!] Use Hilite Mouse Tracking.
  1002 - Use Cell Motion Mouse Tracking.  (MOUSE_REPORT_DRAG)
  1003 - [!] Use All Motion Mouse Tracking.
  1004 - [!] Send FocusIn&#x2F;FocusOut events.
  1005 - [!] Enable Extended Mouse Mode.
  1010 - Scroll to bottom on tty output (rxvt).
  1011 - Scroll to bottom on key press (rxvt).
  1034 - [x] Interpret &quot;meta&quot; key, sets eighth bit.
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
  1050 - [!] Set terminfo&#x2F;termcap function-key mode.
  1051 - [x] Set Sun function-key mode.
  1052 - [x] Set HP function-key mode.
  1053 - [x] Set SCO function-key mode.
  1060 - [x] Set legacy keyboard emulation (X11R6).
  1061 - [!] Set VT220 keyboard emulation.
  2004 - Set bracketed paste mode.

[!] - Not currently implemented, may be in the future.
[x] - Will not implement. (in [..&#x2F;js&#x2F;hterm_vt.js](../js/hterm_vt.js))



###[setDefaultTabStops](hterm_terminal.md):
Set up the default tab stops, starting from a given column.

This sets a tabstop every (column % this.tabWidth) column, starting
from the specified column, or 0 if no column is provided.  It also flags
future resizes to set them up.

This does not clear the existing tab stops first, use clearAllTabStops
for that. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[setFontFamily](hterm_scrollport.md):
Select the font-family and font-smoothing for this scrollport. (in [..&#x2F;js&#x2F;hterm_scrollport.js](../js/hterm_scrollport.js))



###[setFontSize](hterm_terminal.md):
Set the font size for this terminal.

Call setFontSize(0) to reset to the default font size.

This function does not modify the font-size preference. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[setFontSize](hterm_scrollport.md):
Set the font size of the ScrollPort. (in [..&#x2F;js&#x2F;hterm_scrollport.js](../js/hterm_scrollport.js))



###[setForegroundColor](hterm_terminal.md):
Set the foreground color.

If you want this setting to persist, set it through prefs_, rather than
with this method. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[setHeight](hterm_terminal.md):
Set the height of the terminal, resizing the UI to match. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[setInsertMode](hterm_terminal.md):
Set the insert mode bit.

If insert mode is on, existing text beyond the cursor position will be
shifted right to make room for new text.  Otherwise, new text overwrites
any existing text.

Defaults to off. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[setOriginMode](hterm_terminal.md):
Set the origin mode bit.

If origin mode is on, certain VT cursor and scrolling commands measure their
row parameter relative to the VT scroll region.  Otherwise, row 0 corresponds
to the top of the addressable screen.

Defaults to off. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[setProfile](hterm_terminal.md):
Select a preference profile.

This will load the terminal preferences for the given profile name and
associate subsequent preference changes with the new preference profile. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[setRange_](hterm_screen.md):
Returns the node and offset corresponding to position within line.
Supports line overflow. (in [..&#x2F;js&#x2F;hterm_screen.js](../js/hterm_screen.js))



###[setReverseVideo](hterm_terminal.md):
Reverse the foreground and background colors of the terminal.

This only affects text that was drawn with no attributes.

TODO(rginda): Test xterm to see if reverse is respected for text that has
been drawn with attributes that happen to coincide with the default
&#39;no-attribute&#39; colors.  My guess is probably not. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[setReverseWraparound](hterm_terminal.md):
Set the reverse-wraparound mode bit.

If wraparound mode is off, certain VT commands will allow the cursor to wrap
to the end of the previous row.  Otherwise, the cursor is clamped to column
0.

Defaults to off. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[setRowProvider](hterm_scrollport.md):
Change the current rowProvider.

This will clear the row cache and cause a redraw. (in [..&#x2F;js&#x2F;hterm_scrollport.js](../js/hterm_scrollport.js))



###[setScrollWheelMoveMultipler](hterm_terminal.md):
Set the scroll wheel move multiplier.  This will affect how fast the page
scrolls on mousewheel events.

Defaults to 1. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[setScrollWheelMoveMultipler](hterm_scrollport.md):
Set scroll wheel multiplier. This alters how much the screen scrolls on
mouse wheel events. (in [..&#x2F;js&#x2F;hterm_scrollport.js](../js/hterm_scrollport.js))



###[setScrollbarVisible](hterm_scrollport.md):
Set the vertical scrollbar mode of the ScrollPort. (in [..&#x2F;js&#x2F;hterm_scrollport.js](../js/hterm_scrollport.js))



###[setScrollbarVisible](hterm_terminal.md):
Set the scrollbar-visible mode bit.

If scrollbar-visible is on, the vertical scrollbar will be visible.
Otherwise it will not.

Defaults to on. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[setSelectionEnabled](hterm_terminal.md):
Enable or disable mouse based text selection in the terminal. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[setTabStop](hterm_terminal.md):
Set a tab stop at the given column. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[setTerminalProfile](hterm_terminal_io.md):
Change the preference profile for the terminal. (in [..&#x2F;js&#x2F;hterm_terminal_io.js](../js/hterm_terminal_io.js))



###[setTo](hterm.md):
Set the row and column of this instance based on another hterm.RowCol. (in [..&#x2F;js&#x2F;hterm.js](../js/hterm.js))



###[setTo](hterm.md):
Set the height and width of this instance based on another hterm.Size. (in [..&#x2F;js&#x2F;hterm.js](../js/hterm.js))



###[setUserCss](hterm_scrollport.md):
Set a custom stylesheet to include in the scrollport.

Defaults to null, meaning no custom css is loaded.  Set it back to null or
the empty string to remove a previously applied custom css. (in [..&#x2F;js&#x2F;hterm_scrollport.js](../js/hterm_scrollport.js))



###[setVTScrollRegion](hterm_terminal.md):
Set the VT scroll region.

This also resets the cursor position to the absolute (0, 0) position, since
that&#39;s what xterm appears to do.

Setting the scroll region to the full height of the terminal will clear
the scroll region.  This is *NOT* what most terminals do.  We&#39;re explicitly
going &quot;off-spec&quot; here because it makes `screen` and `tmux` overflow into the
local scrollback buffer, which means the scrollbars and shift-pgup&#x2F;pgdn
continue to work as most users would expect. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[setWidth](hterm_terminal.md):
Set the width of the terminal, resizing the UI to match. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[setWindowTitle](hterm_terminal.md):
Change the title of this terminal&#39;s window. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[setWraparound](hterm_terminal.md):
Set the wraparound mode bit.

If wraparound mode is on, certain VT commands will allow the cursor to wrap
to the start of the following row.  Otherwise, the cursor is clamped to the
end of the screen and attempts to write past it are ignored.

Defaults to on. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[shiftRow](hterm_screen.md):
Remove the first row from the screen and return it. (in [..&#x2F;js&#x2F;hterm_screen.js](../js/hterm_screen.js))



###[shiftRows](hterm_screen.md):
Remove rows from the top of the screen and return them as an array. (in [..&#x2F;js&#x2F;hterm_screen.js](../js/hterm_screen.js))



###[show](hterm_frame.md):
Show the UI for this frame.

The iframe src is not loaded until this method is called. (in [..&#x2F;js&#x2F;hterm_frame.js](../js/hterm_frame.js))



###[showOverlay](hterm_terminal.md):
Show the terminal overlay for a given amount of time.

The terminal overlay appears in inverse video in a large font, centered
over the terminal.  You should probably keep the overlay message brief,
since it&#39;s in a large font and you probably aren&#39;t going to check the size
of the terminal first. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[showOverlay](hterm_terminal_io.md):
Show the terminal overlay for a given amount of time.

The terminal overlay appears in inverse video in a large font, centered
over the terminal.  You should probably keep the overlay message brief,
since it&#39;s in a large font and you probably aren&#39;t going to check the size
of the terminal first. (in [..&#x2F;js&#x2F;hterm_terminal_io.js](../js/hterm_terminal_io.js))



###[showZoomWarning_](hterm_terminal.md):
Show or hide the zoom warning.

The zoom warning is a message warning the user that their browser zoom must
be set to 100% in order for hterm to function properly. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[softReset](hterm_terminal.md):
Soft terminal reset.

Perform a soft reset to the default values listed in
http:&#x2F;&#x2F;www.vt100.net&#x2F;docs&#x2F;vt510-rm&#x2F;DECSTR#T5-9 (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[sortCompare](hterm_keyboard_keypattern.md):
A compare callback for Array.prototype.sort().

The bindings code wants to be sure to search through the strictest key
patterns first, so that loosely defined patterns have a lower priority than
exact patterns. (in [..&#x2F;js&#x2F;hterm_keyboard_keypattern.js](../js/hterm_keyboard_keypattern.js))



###[splitNode_](hterm_screen.md):
Split a single node into two nodes at the given offset.

For example:
Given the DOM fragment &#39;&lt;div&gt;&lt;span&gt;Hello World&lt;&#x2F;span&gt;&lt;&#x2F;div&gt;&#39;, call splitNode_
passing the span and an offset of 6.  This would modifiy the fragment to
become: &#39;&lt;div&gt;&lt;span&gt;Hello &lt;&#x2F;span&gt;&lt;span&gt;World&lt;&#x2F;span&gt;&lt;&#x2F;div&gt;&#39;.  If the span
had any attributes they would have been copied to the new span as well.

The to-be-split node must have a container, so that the new node can be
placed next to it. (in [..&#x2F;js&#x2F;hterm_screen.js](../js/hterm_screen.js))



###[subscribe](hterm_pubsub.md):
Subscribe to be notified of messages about a subject. (in [..&#x2F;js&#x2F;hterm_pubsub.js](../js/hterm_pubsub.js))



###[sync](hterm_scrollport.md):
Synchronize this object with the current DOM selection.

This is a one-way synchronization, the DOM selection is copied to this
object, not the other way around. (in [..&#x2F;js&#x2F;hterm_scrollport.js](../js/hterm_scrollport.js))



###[syncBoldSafeState](hterm_terminal.md):
Enable or disable bold based on the enable-bold pref, autodetecting if
necessary. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[syncCharacterSize](hterm_scrollport.md):
Synchronize the character size.

This will re-measure the current character size and adjust the height
of an x-row to match. (in [..&#x2F;js&#x2F;hterm_scrollport.js](../js/hterm_scrollport.js))



###[syncCursorPosition_](hterm_terminal.md):
Synchronizes the visible cursor and document selection with the current
cursor coordinates. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[syncFontFamily](hterm_terminal.md):
Set the CSS &quot;font-family&quot; for this terminal. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[syncMousePasteButton](hterm_terminal.md):
Set this.mousePasteButton based on the mouse-paste-button pref,
autodetecting if necessary. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[syncRowNodesDimensions_](hterm_scrollport.md):
Set the position and size of the row nodes element. (in [..&#x2F;js&#x2F;hterm_scrollport.js](../js/hterm_scrollport.js))



###[syncSelectionCaret](hterm_screen.md):
Set the provided selection object to be a caret selection at the current
cursor position. (in [..&#x2F;js&#x2F;hterm_screen.js](../js/hterm_screen.js))



###[testCannedData](hterm_vt_canned_tests.md):
Test a can of data. (in [..&#x2F;js&#x2F;hterm_vt_canned_tests.js](../js/hterm_vt_canned_tests.js))



###[toString](hterm.md):
Return a string representation of this instance. (in [..&#x2F;js&#x2F;hterm.js](../js/hterm.js))



###[toString](hterm.md):
Return a string representation of this instance. (in [..&#x2F;js&#x2F;hterm.js](../js/hterm.js))



###[uninstallKeyboard](hterm_keyboard.md):
Disable keyboard event capture.

This will allow the browser to process key events normally. (in [..&#x2F;js&#x2F;hterm_keyboard.js](../js/hterm_keyboard.js))



###[uninstallKeyboard](hterm_terminal.md):
Uninstall the keyboard handler for this terminal. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[unshiftRow](hterm_screen.md):
Insert a row at the top of the screen. (in [..&#x2F;js&#x2F;hterm_screen.js](../js/hterm_screen.js))



###[unshiftRows](hterm_screen.md):
Insert rows at the top of the screen. (in [..&#x2F;js&#x2F;hterm_screen.js](../js/hterm_screen.js))



###[unsubscribe](hterm_pubsub.md):
Unsubscribe from a subject. (in [..&#x2F;js&#x2F;hterm_pubsub.js](../js/hterm_pubsub.js))



###[vtScrollDown](hterm_terminal.md):
Shift rows below the cursor down by a given number of lines.

This function respects the current scroll region.

New rows are inserted at the top of the scroll region to fill the
vacated rows.  The new rows not filled out with the current text attributes.

This function does not affect the scrollback rows at all.  Rows shifted
off the bottom are lost. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[vtScrollUp](hterm_terminal.md):
Shift rows in the scroll region upwards by a given number of lines.

New rows are inserted at the bottom of the scroll region to fill the
vacated rows.  The new rows not filled out with the current text attributes.

This function does not affect the scrollback rows at all.  Rows shifted
off the top are lost.

The cursor position is not altered. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[wipeContents](hterm_terminal.md):
Clear primary screen, secondary screen, and the scrollback buffer. (in [..&#x2F;js&#x2F;hterm_terminal.js](../js/hterm_terminal.js))



###[writeUTF8](hterm_terminal_io.md):
Write a UTF-8 encoded byte string to the terminal. (in [..&#x2F;js&#x2F;hterm_terminal_io.js](../js/hterm_terminal_io.js))



###[writelnUTF8](hterm_terminal_io.md):
Write a UTF-8 encoded byte string to the terminal followed by crlf. (in [..&#x2F;js&#x2F;hterm_terminal_io.js](../js/hterm_terminal_io.js))





Classes
=======


