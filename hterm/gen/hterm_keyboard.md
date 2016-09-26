[TOC]


# Global





* * *

### Keyboard(The) 

Keyboard handler.

Consumes onKey* events and invokes onVTKeystroke on the associated
hterm.Terminal object.

See also: [XTERM] as referenced in vt.js.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| The | `hterm.Terminal` | | Terminal object associated with this keyboard. |



### encode() 

Encode a string according to the 'send-encoding' preference.




### installKeyboard(element) 

Capture keyboard events sent to the associated element.

This enables the keyboard.  Captured events are consumed by this class
and will not perform their default action or bubble to other elements.

Passing a null element will uninstall the keyboard handlers.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| element | `HTMLElement` | | The element whose events should be captured, or
    null to disable the keyboard. |



### uninstallKeyboard() 

Disable keyboard event capture.

This will allow the browser to process key events normally.




### onTextInput_() 

Handle onTextInput events.

We're not actually supposed to get these, but we do on the Mac in the case
where a third party app sends synthetic keystrokes to Chrome.




### onKeyPress_() 

Handle onKeyPress events.




### preventChromeAppNonCtrlShiftDefault_() 

Prevent default handling for non-ctrl-shifted event.

When combined with Chrome permission 'app.window.fullscreen.overrideEsc',
and called for both key down and key up events,
the ESC key remains usable within fullscreen Chrome app windows.




### onKeyDown_() 

Handle onKeyDown events.





* * *








