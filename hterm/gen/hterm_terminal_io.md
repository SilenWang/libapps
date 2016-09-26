[TOC]


# Global





* * *

### IO(terminal) 

Input/Output interface used by commands to communicate with the terminal.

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
  to talk to a Terminal instance through an IPC mechanism.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| terminal | `hterm.Terminal` | | Input/Output interface used by commands to communicate with the terminal.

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
  to talk to a Terminal instance through an IPC mechanism. |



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



### createFrame(url, opt_options) 

Open an frame in the current terminal window, pointed to the specified
url.

Eventually we'll probably need size/position/decoration options.
The user should also be able to move/resize the frame.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| url | `string` | | The URL to load in the frame. |
| opt_options | `Object` | | Optional frame options.  Not implemented. |



### setTerminalProfile(profileName) 

Change the preference profile for the terminal.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| profileName | `string` | | The name of the preference profile to activate. |



### push() 

Create a new hterm.Terminal.IO instance and make it active on the Terminal
object associated with this instance.

This is used to pass control of the terminal IO off to a subcommand.  The
IO.pop() method can be used to restore control when the subcommand completes.




### pop() 

Restore the Terminal's previous IO object.




### sendString(string) 

Called when data needs to be sent to the current command.

Clients should override this to receive notification of pending data.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| string | `string` | | The data to send. |



### onVTKeystroke(string) 

Called when a terminal keystroke is detected.

Clients should override this to receive notification of keystrokes.

The keystroke data will be encoded according to the 'send-encoding'
preference.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| string | `string` | | The VT key sequence. |



### onTerminalResize(terminal, terminal) 

Called when terminal size is changed.

Clients should override this to receive notification of resize.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| terminal | `string | integer` | | width. |
| terminal | `string | integer` | | height. |



### writeUTF8(string) 

Write a UTF-8 encoded byte string to the terminal.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| string | `string` | | The UTF-8 encoded string to print. |



### writelnUTF8(string) 

Write a UTF-8 encoded byte string to the terminal followed by crlf.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| string | `string` | | The UTF-8 encoded string to print. |




* * *








