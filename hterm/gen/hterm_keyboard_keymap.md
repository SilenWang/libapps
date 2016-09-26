[TOC]


# Global





* * *

### KeyMap() 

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
vt.js, starting with the section titled "Alt and Meta Keys".




### addKeyDef() 

Add a single key definition.

The definition is a hash containing the following keys: 'keyCap', 'normal',
'control', and 'alt'.

 - keyCap is a string identifying the key.  For printable
   keys, the key cap should be exactly two characters, starting with the
   unshifted version.  For example, 'aA', 'bB', '1!' and '=+'.  For
   non-printable the key cap should be surrounded in square braces, as in
   '[INS]', '[LEFT]'.  By convention, non-printable keycaps are in uppercase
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
state of the modifier keys, as specified in the final table of "PC-Style
Function Keys" from [XTERM].




### addKeyDefs() 

Add mutiple key definitions in a single call.

This function takes the key definitions as variable argument list.  Each
argument is the key definition specified as an array.

(If the function took everything as one big hash we couldn't detect
duplicates, and there would be a lot more typing involved.)

Each key definition should have 6 elements: (keyCode, keyCap, normal action,
control action, alt action and meta action).  See KeyMap.addKeyDef for the
meaning of these elements.




### reset() 

Set up the default state for this keymap.




### onKeyInsert_() 

Either allow the paste or send a key sequence.




### onKeyHome_() 

Either scroll the scrollback buffer or send a key sequence.




### onKeyEnd_() 

Either scroll the scrollback buffer or send a key sequence.




### onKeyPageUp_() 

Either scroll the scrollback buffer or send a key sequence.




### onKeyDel_() 

Either send a true DEL, or sub in meta-backspace.

On Chrome OS, if we know the alt key is down, but we get a DEL event that
claims that the alt key is not pressed, we know the DEL was a synthetic
one from a user that hit alt-backspace. Based on a user pref, we can sub
in meta-backspace in this case.




### onKeyPageDown_() 

Either scroll the scrollback buffer or send a key sequence.




### onClear_() 

Clear the primary/alternate screens and the scrollback buffer.




### onCtrlNum_() 

Either pass Ctrl-1..9 to the browser or send them to the host.

Note that Ctrl-1 and Ctrl-9 don't actually have special sequences mapped
to them in xterm or gnome-terminal.  The range is really Ctrl-2..8, but
we handle 1..9 since Chrome treats the whole range special.




### onAltNum_() 

Either pass Alt-1..9 to the browser or send them to the host.




### onMetaNum_() 

Either pass Meta-1..9 to the browser or send them to the host.




### onCtrlC_() 

Either send a ^C or interpret the keystroke as a copy command.




### onCtrlN_() 

Either send a ^N or open a new window to the same location.




### onCtrlV_() 

Either send a ^V or allow the browser to interpret the keystroke as a paste
command.

The default behavior is to paste if the user presses Ctrl-Shift-V, and send
a ^V if the user presses Ctrl-V. This can be flipped with the
'ctrl-v-paste' preference.




### onMetaN_() 

Either the default action or open a new window to the same location.




### onMetaC_() 

Either send a Meta-C or allow the browser to interpret the keystroke as a
copy command.

If there is no selection, or if the user presses Meta-Shift-C, then we'll
transmit an '\x1b' (if metaSendsEscape is on) followed by 'c' or 'C'.

If there is a selection, we defer to the browser.  In this case we clear out
the selection so the user knows we heard them, and also to give them a
chance to send a Meta-C by just hitting the key again.




### onMetaV_() 

Either PASS or DEFAULT Meta-V, depending on preference.

Always PASS Meta-Shift-V to allow browser to interpret the keystroke as
a paste command.




### onPlusMinusZero_() 

Handle font zooming.

The browser's built-in zoom has a bit of an issue at certain zoom levels.
At some magnifications, the measured height of a row of text differs from
the height that was explicitly set.

We override the browser zoom keys to change the ScrollPort's font size to
avoid the issue.





* * *








