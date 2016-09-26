[TOC]


# Global





* * *

### Terminal(opt_profileId) 

Constructor for the Terminal class.

A Terminal pulls together the hterm.ScrollPort, hterm.Screen and hterm.VT100
classes to provide the complete terminal functionality.

There are a number of lower-level Terminal methods that can be called
directly to manipulate the cursor, text, scroll region, and other terminal
attributes.  However, the primary method is interpret(), which parses VT
escape sequences and invokes the appropriate Terminal methods.

This class was heavily influenced by Cory Maccarrone's Framebuffer class.

TODO(rginda): Eventually we're going to need to support characters which are
displayed twice as wide as standard latin characters.  This is to support
CJK (and possibly other character sets).

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| opt_profileId | `string` | | Optional preference profile name.  If not
    provided, defaults to 'default'. |



### onTerminalReady() 

Clients should override this to be notified when the terminal is ready
for use.

The terminal initialization is asynchronous, and shouldn't be used before
this method is called.




### setProfile(newName, opt_callback) 

Select a preference profile.

This will load the terminal preferences for the given profile name and
associate subsequent preference changes with the new preference profile.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| newName | `string` | | The name of the preference profile.  Forward slash
    characters will be removed from the name. |
| opt_callback | `function` | | Optional callback to invoke when the profile
    transition is complete. |



### getPrefs() 

Returns the preferences manager used for configuring this terminal.




### setBracketedPaste() 

Enable or disable bracketed paste mode.




### setCursorColor() 

Set the color for the cursor.

If you want this setting to persist, set it through prefs_, rather than
with this method.




### getCursorColor() 

Return the current cursor color as a string.




### setSelectionEnabled() 

Enable or disable mouse based text selection in the terminal.




### setBackgroundColor() 

Set the background color.

If you want this setting to persist, set it through prefs_, rather than
with this method.




### getBackgroundColor() 

Return the current terminal background color.

Intended for use by other classes, so we don't have to expose the entire
prefs_ object.




### setForegroundColor() 

Set the foreground color.

If you want this setting to persist, set it through prefs_, rather than
with this method.




### getForegroundColor() 

Return the current terminal foreground color.

Intended for use by other classes, so we don't have to expose the entire
prefs_ object.




### runCommandClass(commandClass, argString) 

Create a new instance of a terminal command and run it with a given
argument string.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| commandClass | `function` | | The constructor for a terminal command. |
| argString | `string` | | The argument string to pass to the command. |



### isPrimaryScreen() 

Returns true if the current screen is the primary screen, false otherwise.




### installKeyboard() 

Install the keyboard handler for this terminal.

This will prevent the browser from seeing any keystrokes sent to the
terminal.




### uninstallKeyboard() 

Uninstall the keyboard handler for this terminal.




### setFontSize(px) 

Set the font size for this terminal.

Call setFontSize(0) to reset to the default font size.

This function does not modify the font-size preference.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| px | `number` | | The desired font size, in pixels. |



### getFontSize() 

Get the current font size.




### getFontFamily() 

Get the current font family.




### syncFontFamily() 

Set the CSS "font-family" for this terminal.




### syncMousePasteButton() 

Set this.mousePasteButton based on the mouse-paste-button pref,
autodetecting if necessary.




### syncBoldSafeState() 

Enable or disable bold based on the enable-bold pref, autodetecting if
necessary.




### saveCursor() 

Return a copy of the current cursor position.


**Returns**: `hterm.RowCol`, The RowCol object representing the current position.


### getZoomFactor() 

Return the current browser zoom factor applied to the terminal.


**Returns**: `number`, The current browser zoom factor.


### setWindowTitle() 

Change the title of this terminal's window.




### restoreCursor(cursor) 

Restore a previously saved cursor position.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| cursor | `hterm.RowCol` | | The position to restore. |



### clearCursorOverflow() 

Clear the cursor's overflow flag.




### setCursorShape() 

Sets the cursor shape




### getCursorShape() 

Get the cursor shape




### setWidth() 

Set the width of the terminal, resizing the UI to match.




### setHeight() 

Set the height of the terminal, resizing the UI to match.




### realizeSize_() 

Deal with terminal size changes.




### realizeWidth_() 

Deal with terminal width changes.

This function does what needs to be done when the terminal width changes
out from under us.  It happens here rather than in onResize_() because this
code may need to run synchronously to handle programmatic changes of
terminal width.

Relying on the browser to send us an async resize event means we may not be
in the correct state yet when the next escape sequence hits.




### realizeHeight_() 

Deal with terminal height changes.

This function does what needs to be done when the terminal height changes
out from under us.  It happens here rather than in onResize_() because this
code may need to run synchronously to handle programmatic changes of
terminal height.

Relying on the browser to send us an async resize event means we may not be
in the correct state yet when the next escape sequence hits.




### scrollHome() 

Scroll the terminal to the top of the scrollback buffer.




### scrollEnd() 

Scroll the terminal to the end.




### scrollPageUp() 

Scroll the terminal one page up (minus one line) relative to the current
position.




### scrollPageDown() 

Scroll the terminal one page down (minus one line) relative to the current
position.




### wipeContents() 

Clear primary screen, secondary screen, and the scrollback buffer.




### reset() 

Full terminal reset.




### softReset() 

Soft terminal reset.

Perform a soft reset to the default values listed in
http://www.vt100.net/docs/vt510-rm/DECSTR#T5-9




### forwardTabStop() 

Move the cursor forward to the next tab stop, or to the last column
if no more tab stops are set.




### backwardTabStop() 

Move the cursor backward to the previous tab stop, or to the first column
if no previous tab stops are set.




### setTabStop(column) 

Set a tab stop at the given column.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| column | `int` | | Zero based column. |



### clearTabStopAtCursor() 

Clear the tab stop at the current cursor position.

No effect if there is no tab stop at the current cursor position.




### clearAllTabStops() 

Clear all tab stops.




### setDefaultTabStops(opt_start) 

Set up the default tab stops, starting from a given column.

This sets a tabstop every (column % this.tabWidth) column, starting
from the specified column, or 0 if no column is provided.  It also flags
future resizes to set them up.

This does not clear the existing tab stops first, use clearAllTabStops
for that.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| opt_start | `int` | | Optional starting zero based starting column, useful
    for filling out missing tab stops when the terminal is resized. |



### interpret(str) 

Interpret a sequence of characters.

Incomplete escape sequences are buffered until the next call.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| str | `string` | | Sequence of characters to interpret or pass through. |



### decorate(div) 

Take over the given DIV for use as the terminal display.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| div | `HTMLDivElement` | | The div to use as the terminal display. |



### getDocument() 

Return the HTML document that contains the terminal DOM nodes.




### focus() 

Focus the terminal.




### getRowNode(index) 

Return the HTML Element for a given row index.

This is a method from the RowProvider interface.  The ScrollPort uses
it to fetch rows on demand as they are scrolled into view.

TODO(rginda): Consider saving scrollback rows as (HTML source, text content)
pairs to conserve memory.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| index | `integer` | | The zero-based row index, measured relative to the
    start of the scrollback buffer.  On-screen rows will always have the
    largest indicies. |

**Returns**: `HTMLElement`, The 'x-row' element containing for the requested row.


### getRowsText(start, end) 

Return the text content for a given range of rows.

This is a method from the RowProvider interface.  The ScrollPort uses
it to fetch text content on demand when the user attempts to copy their
selection to the clipboard.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| start | `integer` | | The zero-based row index to start from, measured
    relative to the start of the scrollback buffer.  On-screen rows will
    always have the largest indicies. |
| end | `integer` | | The zero-based row index to end on, measured
    relative to the start of the scrollback buffer. |

**Returns**: `string`, A single string containing the text value of the range of
    rows.  Lines will be newline delimited, with no trailing newline.


### getRowText(index) 

Return the text content for a given row.

This is a method from the RowProvider interface.  The ScrollPort uses
it to fetch text content on demand when the user attempts to copy their
selection to the clipboard.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| index | `integer` | | The zero-based row index to return, measured
    relative to the start of the scrollback buffer.  On-screen rows will
    always have the largest indicies. |

**Returns**: `string`, A string containing the text value of the selected row.


### getRowCount() 

Return the total number of rows in the addressable screen and in the
scrollback buffer of this terminal.

This is a method from the RowProvider interface.  The ScrollPort uses
it to compute the size of the scrollbar.


**Returns**: `integer`, The number of rows in this terminal.


### appendRows_() 

Create DOM nodes for new rows and append them to the end of the terminal.

This is the only correct way to add a new DOM node for a row.  Notice that
the new row is appended to the bottom of the list of rows, and does not
require renumbering (of the rowIndex property) of previous rows.

If you think you want a new blank row somewhere in the middle of the
terminal, look into moveRows_().

This method does not pay attention to vtScrollTop/Bottom, since you should
be using moveRows() in cases where they would matter.

The cursor will be positioned at column 0 of the first inserted line.




### moveRows_() 

Relocate rows from one part of the addressable screen to another.

This is used to recycle rows during VT scrolls (those which are driven
by VT commands, rather than by the user manipulating the scrollbar.)

In this case, the blank lines scrolled into the scroll region are made of
the nodes we scrolled off.  These have their rowIndex properties carefully
renumbered so as not to confuse the ScrollPort.




### renumberRows_() 

Renumber the rowIndex property of the given range of rows.

The start and end indicies are relative to the screen, not the scrollback.
Rows in the scrollback buffer cannot be renumbered.  Since they are not
addressable (you can't delete them, scroll them, etc), you should have
no need to renumber scrollback rows.




### print() 

Print a string to the terminal.

This respects the current insert and wraparound modes.  It will add new lines
to the end of the terminal, scrolling off the top into the scrollback buffer
if necessary.

The string is *not* parsed for escape codes.  Use the interpret() method if
that's what you're after.




### setVTScrollRegion(scrollTop, scrollBottom) 

Set the VT scroll region.

This also resets the cursor position to the absolute (0, 0) position, since
that's what xterm appears to do.

Setting the scroll region to the full height of the terminal will clear
the scroll region.  This is *NOT* what most terminals do.  We're explicitly
going "off-spec" here because it makes `screen` and `tmux` overflow into the
local scrollback buffer, which means the scrollbars and shift-pgup/pgdn
continue to work as most users would expect.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| scrollTop | `integer` | | The zero-based top of the scroll region. |
| scrollBottom | `integer` | | The zero-based bottom of the scroll region,
    inclusive. |



### getVTScrollTop() 

Return the top row index according to the VT.

This will return 0 unless the terminal has been told to restrict scrolling
to some lower row.  It is used for some VT cursor positioning and scrolling
commands.


**Returns**: `integer`, The topmost row in the terminal's scroll region.


### getVTScrollBottom() 

Return the bottom row index according to the VT.

This will return the height of the terminal unless the it has been told to
restrict scrolling to some higher row.  It is used for some VT cursor
positioning and scrolling commands.


**Returns**: `integer`, The bottommost row in the terminal's scroll region.


### newLine() 

Process a '\n' character.

If the cursor is on the final row of the terminal this will append a new
blank row to the screen and scroll the topmost row into the scrollback
buffer.

Otherwise, this moves the cursor to column zero of the next row.




### lineFeed() 

Like newLine(), except maintain the cursor column.




### formFeed() 

If autoCarriageReturn is set then newLine(), else lineFeed().




### reverseLineFeed() 

Move the cursor up one row, possibly inserting a blank line.

The cursor column is not changed.




### eraseToLeft() 

Replace all characters to the left of the current cursor with the space
character.

TODO(rginda): This should probably *remove* the characters (not just replace
with a space) if there are no characters at or beyond the current cursor
position.




### eraseToRight() 

Erase a given number of characters to the right of the cursor.

The cursor position is unchanged.

If the current background color is not the default background color this
will insert spaces rather than delete.  This is unfortunate because the
trailing space will affect text selection, but it's difficult to come up
with a way to style empty space that wouldn't trip up the hterm.Screen
code.

eraseToRight is ignored in the presence of a cursor overflow.  This deviates
from xterm, but agrees with gnome-terminal and konsole, xfce4-terminal.  See
crbug.com/232390 for details.




### eraseLine() 

Erase the current line.

The cursor position is unchanged.




### eraseAbove() 

Erase all characters from the start of the screen to the current cursor
position, regardless of scroll region.

The cursor position is unchanged.




### eraseBelow() 

Erase all characters from the current cursor position to the end of the
screen, regardless of scroll region.

The cursor position is unchanged.




### fill(ch) 

Fill the terminal with a given character.

This methods does not respect the VT scroll region.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| ch | `string` | | The character to use for the fill. |



### clearHome(opt_screen) 

Erase the entire display and leave the cursor at (0, 0).

This does not respect the scroll region.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| opt_screen | `hterm.Screen` | | Optional screen to operate on.  Defaults
    to the current screen. |



### clear(opt_screen) 

Erase the entire display without changing the cursor position.

The cursor position is unchanged.  This does not respect the scroll
region.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| opt_screen | `hterm.Screen` | | Optional screen to operate on.  Defaults
    to the current screen. |



### insertLines(count) 

VT command to insert lines at the current cursor row.

This respects the current scroll region.  Rows pushed off the bottom are
lost (they won't show up in the scrollback buffer).

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| count | `integer` | | The number of lines to insert. |



### deleteLines() 

VT command to delete lines at the current cursor row.

New rows are added to the bottom of scroll region to take their place.  New
rows are strictly there to take up space and have no content or style.




### insertSpace() 

Inserts the given number of spaces at the current cursor position.

The cursor position is not changed.




### deleteChars(count) 

Forward-delete the specified number of characters starting at the cursor
position.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| count | `integer` | | The number of characters to delete. |



### vtScrollUp(count) 

Shift rows in the scroll region upwards by a given number of lines.

New rows are inserted at the bottom of the scroll region to fill the
vacated rows.  The new rows not filled out with the current text attributes.

This function does not affect the scrollback rows at all.  Rows shifted
off the top are lost.

The cursor position is not altered.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| count | `integer` | | The number of rows to scroll. |



### vtScrollDown(count) 

Shift rows below the cursor down by a given number of lines.

This function respects the current scroll region.

New rows are inserted at the top of the scroll region to fill the
vacated rows.  The new rows not filled out with the current text attributes.

This function does not affect the scrollback rows at all.  Rows shifted
off the bottom are lost.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| count | `integer` | | The number of rows to scroll. |



### setCursorPosition(row, row) 

Set the cursor position.

The cursor row is relative to the scroll region if the terminal has
'origin mode' enabled, or relative to the addressable screen otherwise.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| row | `integer` | | The new zero-based cursor row. |
| row | `integer` | | The new zero-based cursor column. |



### setCursorColumn(column) 

Set the cursor column.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| column | `integer` | | The new zero-based cursor column. |



### getCursorColumn() 

Return the cursor column.


**Returns**: `integer`, The zero-based cursor column.


### setAbsoluteCursorRow(row) 

Set the cursor row.

The cursor row is relative to the scroll region if the terminal has
'origin mode' enabled, or relative to the addressable screen otherwise.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| row | `integer` | | The new cursor row. |



### getCursorRow() 

Return the cursor row.


**Returns**: `integer`, The zero-based cursor row.


### scheduleRedraw_() 

Request that the ScrollPort redraw itself soon.

The redraw will happen asynchronously, soon after the call stack winds down.
Multiple calls will be coalesced into a single redraw.




### scheduleScrollDown_() 

Request that the ScrollPort be scrolled to the bottom.

The scroll will happen asynchronously, soon after the call stack winds down.
Multiple calls will be coalesced into a single scroll.

This affects the scrollbar position of the ScrollPort, and has nothing to
do with the VT scroll commands.




### cursorUp(count) 

Move the cursor up a specified number of rows.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| count | `integer` | | The number of rows to move the cursor. |



### cursorDown(count) 

Move the cursor down a specified number of rows.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| count | `integer` | | The number of rows to move the cursor. |



### cursorLeft(count) 

Move the cursor left a specified number of columns.

If reverse wraparound mode is enabled and the previous row wrapped into
the current row then we back up through the wraparound as well.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| count | `integer` | | The number of columns to move the cursor. |



### cursorRight(count) 

Move the cursor right a specified number of columns.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| count | `integer` | | The number of columns to move the cursor. |



### setReverseVideo() 

Reverse the foreground and background colors of the terminal.

This only affects text that was drawn with no attributes.

TODO(rginda): Test xterm to see if reverse is respected for text that has
been drawn with attributes that happen to coincide with the default
'no-attribute' colors.  My guess is probably not.




### ringBell() 

Ring the terminal bell.

This will not play the bell audio more than once per second.




### setOriginMode(state) 

Set the origin mode bit.

If origin mode is on, certain VT cursor and scrolling commands measure their
row parameter relative to the VT scroll region.  Otherwise, row 0 corresponds
to the top of the addressable screen.

Defaults to off.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| state | `boolean` | | True to set origin mode, false to unset. |



### setInsertMode(state) 

Set the insert mode bit.

If insert mode is on, existing text beyond the cursor position will be
shifted right to make room for new text.  Otherwise, new text overwrites
any existing text.

Defaults to off.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| state | `boolean` | | True to set insert mode, false to unset. |



### setAutoCarriageReturn() 

Set the auto carriage return bit.

If auto carriage return is on then a formfeed character is interpreted
as a newline, otherwise it's the same as a linefeed.  The difference boils
down to whether or not the cursor column is reset.




### setWraparound(state) 

Set the wraparound mode bit.

If wraparound mode is on, certain VT commands will allow the cursor to wrap
to the start of the following row.  Otherwise, the cursor is clamped to the
end of the screen and attempts to write past it are ignored.

Defaults to on.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| state | `boolean` | | True to set wraparound mode, false to unset. |



### setReverseWraparound(state) 

Set the reverse-wraparound mode bit.

If wraparound mode is off, certain VT commands will allow the cursor to wrap
to the end of the previous row.  Otherwise, the cursor is clamped to column
0.

Defaults to off.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| state | `boolean` | | True to set reverse-wraparound mode, false to unset. |



### setAlternateMode(state) 

Selects between the primary and alternate screens.

If alternate mode is on, the alternate screen is active.  Otherwise the
primary screen is active.

Swapping screens has no effect on the scrollback buffer.

Each screen maintains its own cursor position.

Defaults to off.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| state | `boolean` | | True to set alternate mode, false to unset. |



### setCursorBlink(state) 

Set the cursor-blink mode bit.

If cursor-blink is on, the cursor will blink when it is visible.  Otherwise
a visible cursor does not blink.

You should make sure to turn blinking off if you're going to dispose of a
terminal, otherwise you'll leak a timeout.

Defaults to on.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| state | `boolean` | | True to set cursor-blink mode, false to unset. |



### setCursorVisible(state) 

Set the cursor-visible mode bit.

If cursor-visible is on, the cursor will be visible.  Otherwise it will not.

Defaults to on.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| state | `boolean` | | True to set cursor-visible mode, false to unset. |



### syncCursorPosition_() 

Synchronizes the visible cursor and document selection with the current
cursor coordinates.




### restyleCursor_() 

Adjusts the style of this.cursorNode_ according to the current cursor shape
and character cell dimensions.




### scheduleSyncCursorPosition_() 

Synchronizes the visible cursor with the current cursor coordinates.

The sync will happen asynchronously, soon after the call stack winds down.
Multiple calls will be coalesced into a single sync.




### showZoomWarning_(state) 

Show or hide the zoom warning.

The zoom warning is a message warning the user that their browser zoom must
be set to 100% in order for hterm to function properly.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| state | `boolean` | | True to show the message, false to hide it. |



### showOverlay(msg, opt_timeout) 

Show the terminal overlay for a given amount of time.

The terminal overlay appears in inverse video in a large font, centered
over the terminal.  You should probably keep the overlay message brief,
since it's in a large font and you probably aren't going to check the size
of the terminal first.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| msg | `string` | | The text (not HTML) message to display in the overlay. |
| opt_timeout | `number` | | The amount of time to wait before fading out
    the overlay.  Defaults to 1.5 seconds.  Pass null to have the overlay
    stay up forever (or until the next overlay). |



### paste() 

Paste from the system clipboard to the terminal.




### copyStringToClipboard() 

Copy a string to the system clipboard.

Note: If there is a selected range in the terminal, it'll be cleared.




### copySelectionToClipboard() 

Copy the current selection to the system clipboard, then clear it after a
short delay.




### onVTKeystroke(string) 

Invoked by hterm.Terminal.Keyboard when a VT keystroke is detected.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| string | `string` | | The VT string representing the keystroke, in UTF-16. |



### onMouse_() 

Add the terminalRow and terminalColumn properties to mouse events and
then forward on to onMouse().

The terminalRow and terminalColumn properties contain the (row, column)
coordinates for the mouse event.




### onMouse() 

Clients should override this if they care to know about mouse events.

The event parameter will be a normal DOM mouse click event with additional
'terminalRow' and 'terminalColumn' properties.




### onFocusChange_() 

React when focus changes.




### onScroll_() 

React when the ScrollPort is scrolled.




### onPaste_() 

React when text is pasted into the scrollPort.




### onCopy_() 

React when the user tries to copy from the scrollPort.




### onResize_() 

React when the ScrollPort is resized.

Note: This function should not directly contain code that alters the internal
state of the terminal.  That kind of code belongs in realizeWidth or
realizeHeight, so that it can be executed synchronously in the case of a
programmatic width change.




### onCursorBlink_() 

Service the cursor blink timeout.




### setScrollbarVisible(state) 

Set the scrollbar-visible mode bit.

If scrollbar-visible is on, the vertical scrollbar will be visible.
Otherwise it will not.

Defaults to on.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| state | `boolean` | | True to set scrollbar-visible mode, false to unset. |



### setScrollWheelMoveMultipler() 

Set the scroll wheel move multiplier.  This will affect how fast the page
scrolls on mousewheel events.

Defaults to 1.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| multiplier. | `number` | | Set the scroll wheel move multiplier.  This will affect how fast the page
scrolls on mousewheel events.

Defaults to 1. |



### closeBellNotifications_() 

Close all web notifications created by terminal bells.





* * *








