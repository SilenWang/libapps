[TOC]


# Global





* * *

### Frame(terminal, url, opt_options) 

Construct a new frame for the given terminal.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| terminal | `hterm.Terminal` | | The parent terminal object. |
| url | `String` | | The url to load in the frame. |
| opt_options | `Object` | | Optional options for the frame.  Not implemented. |



### onMessage_() 

Handle messages from the iframe.




### onMessage() 

Clients could override this, I guess.

It doesn't support multiple listeners, but I'm not sure that would make sense
here.  It's probably better to speak directly to our parents.




### onLoad_() 

Handle iframe onLoad event.




### onLoad() 

Clients may override this.




### sendTerminalInfo_() 

Sends the terminal-info message to the iframe.




### onCloseClicked_() 

User clicked the close button on the frame decoration.




### close() 

Close this frame.




### onClose() 

Clients may override this.




### postMessage() 

Send a message to the iframe.




### show() 

Show the UI for this frame.

The iframe src is not loaded until this method is called.





* * *








