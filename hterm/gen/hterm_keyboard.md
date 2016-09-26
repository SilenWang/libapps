[TOC]


# Global





* * *

## Class: Keyboard
Keyboard handler.

Consumes onKey* events and invokes onVTKeystroke on the associated
hterm.Terminal object.

See also: [XTERM] as referenced in vt.js.

**keyMap**:  , The current key map.
**altGrMode**:  , none: Disable any AltGr related munging.
ctrl-alt: Assume Ctrl+Alt means AltGr.
left-alt: Assume left Alt means AltGr.
right-alt: Assume right Alt means AltGr.
**shiftInsertPaste**:  , If true, Shift-Insert will fall through to the browser as a paste.
If false, the keystroke will be sent to the host.
**homeKeysScroll**:  , If true, home/end will control the terminal scrollbar and shift home/end
will send the VT keycodes.  If false then home/end sends VT codes and
shift home/end scrolls.
**pageKeysScroll**:  , Same as above, except for page up/page down.
**ctrlPlusMinusZeroZoom**:  , If true, Ctrl-Plus/Minus/Zero controls zoom.
If false, Ctrl-Shift-Plus/Minus/Zero controls zoom, Ctrl-Minus sends ^_,
Ctrl-Plus/Zero do nothing.
**ctrlCCopy**:  , Ctrl+C copies if true, sends ^C to host if false.
Ctrl+Shift+C sends ^C to host if true, copies if false.
**ctrlVPaste**:  , Ctrl+V pastes if true, sends ^V to host if false.
Ctrl+Shift+V sends ^V to host if true, pastes if false.
**applicationKeypad**:  , Enable/disable application keypad.

This changes the way numeric keys are sent from the keyboard.
**applicationCursor**:  , Enable/disable the application cursor mode.

This changes the way cursor keys are sent from the keyboard.
**backspaceSendsBackspace**:  , If true, the backspace should send BS ('\x08', aka ^H).  Otherwise
the backspace key should send '\x7f'.
**characterEncoding**:  , The encoding method for data sent to the host.
**metaSendsEscape**:  , Set whether the meta key sends a leading escape or not.
**passMetaV**:  , Set whether meta-V gets passed to host.
**altSendsWhat**:  , Controls how the alt key is handled.

 escape....... Send an ESC prefix.
 8-bit........ Add 128 to the unshifted character as in xterm.
 browser-key.. Wait for the keypress event and see what the browser says.
               (This won't work well on platforms where the browser
                performs a default action for some alt sequences.)

This setting only matters when alt is distinct from meta (altIsMeta is
false.)
**altIsMeta**:  , Set whether the alt key acts as a meta key, instead of producing 8-bit
characters.

True to enable, false to disable, null to autodetect based on platform.
**altBackspaceIsMetaBackspace**:  , If true, tries to detect DEL key events that are from alt-backspace on
Chrome OS vs from a true DEL key press.

Background: At the time of writing, on Chrome OS, alt-backspace is mapped
to DEL. Some users may be happy with this, but others may be frustrated
that it's impossible to do meta-backspace. If the user enables this pref,
we use a trick to tell a true DEL keypress from alt-backspace: on
alt-backspace, we will see the alt key go down, then get a DEL keystroke
that indicates that alt is not pressed. See http://crbug.com/174410 .
**altKeyPressed**:  , Used to keep track of the current alt-key state, which is necessary for
the altBackspaceIsMetaBackspace preference above and for the altGrMode
preference.  This is a bitmap with where bit positions correspond to the
"location" property of the key event.
**mediaKeysAreFKeys**:  , If true, Chrome OS media keys will be mapped to their F-key equivalent.
E.g. "Back" will be mapped to F1. If false, Chrome will handle the keys.
**previousAltSendsWhat_**:  , Holds the previous setting of altSendsWhat when DECSET 1039 is used. When
DECRST 1039 is used, altSendsWhat is changed back to this and this is
nulled out.
**KeyActions**:  , Special handling for keyCodes in a keyboard layout.
**CANCEL**:  , Call preventDefault and stopPropagation for this key event and nothing
else.
**DEFAULT**:  , This performs the default terminal action for the key.  If used in the
'normal' action and the the keystroke represents a printable key, the
character will be sent to the host.  If used in one of the modifier
actions, the terminal will perform the normal action after (possibly)
altering it.

 - If the normal sequence starts with CSI, the sequence will be adjusted
   to include the modifier parameter as described in [XTERM] in the final
   table of the "PC-Style Function Keys" section.

 - If the control key is down and the key represents a printable character,
   and the uppercase version of the unshifted keycap is between
   64 (ASCII '@') and 95 (ASCII '_'), then the uppercase version of the
   unshifted keycap minus 64 is sent.  This makes '^@' send '\x00' and
   '^_' send '\x1f'.  (Note that one higher that 0x1f is 0x20, which is
   the first printable ASCII value.)

 - If the alt key is down and the key represents a printable character then
   the value of the character is shifted up by 128.

 - If meta is down and configured to send an escape, '\x1b' will be sent
   before the normal action is performed.
**PASS**:  , Causes the terminal to opt out of handling the key event, instead letting
the browser deal with it.
**STRIP**:  , Insert the first or second character of the keyCap, based on e.shiftKey.
The key will be handled in onKeyDown, and e.preventDefault() will be
called.

It is useful for a modified key action, where it essentially strips the
modifier while preventing the browser from reacting to the key.
### Keyboard.encode() 

Encode a string according to the 'send-encoding' preference.



### Keyboard.installKeyboard(element) 

Capture keyboard events sent to the associated element.

This enables the keyboard.  Captured events are consumed by this class
and will not perform their default action or bubble to other elements.

Passing a null element will uninstall the keyboard handlers.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| element | `HTMLElement` | | The element whose events should be captured, or
    null to disable the keyboard. |


### Keyboard.uninstallKeyboard() 

Disable keyboard event capture.

This will allow the browser to process key events normally.



### Keyboard.onTextInput_() 

Handle onTextInput events.

We're not actually supposed to get these, but we do on the Mac in the case
where a third party app sends synthetic keystrokes to Chrome.



### Keyboard.onKeyPress_() 

Handle onKeyPress events.



### Keyboard.preventChromeAppNonCtrlShiftDefault_() 

Prevent default handling for non-ctrl-shifted event.

When combined with Chrome permission 'app.window.fullscreen.overrideEsc',
and called for both key down and key up events,
the ESC key remains usable within fullscreen Chrome app windows.



### Keyboard.onKeyDown_() 

Handle onKeyDown events.





* * *








