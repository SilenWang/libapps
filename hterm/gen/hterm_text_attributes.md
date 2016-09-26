[TOC]


# Global





* * *

## Class: TextAttributes
Constructor for TextAttribute objects.

These objects manage a set of text attributes such as foreground/
background color, bold, faint, italic, blink, underline, and strikethrough.

TextAttribute instances can be used to construct a DOM container implementing
the current attributes, or to test an existing DOM container for
compatibility with the current attributes.

**enableBold**:  , If false, we ignore the bold attribute.

This is used for fonts that have a bold version that is a different size
than the normal weight version.
**enableBoldAsBright**:  , If true, use bright colors (if available) for bold text.

This setting is independent of the enableBold setting.
**DEFAULT_COLOR**:  , A sentinel constant meaning "whatever the default color is in this context".
**SRC_DEFAULT**:  , A constant string used to specify that source color is context default.
**SRC_RGB**:  , A constant string used to specify that the source of a color is a valid
rgb( r, g, b) specifier.
### TextAttributes.setDocument(document) 

The document object which should own the DOM nodes created by this instance.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| document | `HTMLDocument` | | The parent document. |


### TextAttributes.clone() 

Create a deep copy of this object.


**Returns**: `hterm.TextAttributes`, A deep copy of this object.

### TextAttributes.reset() 

Reset the current set of attributes.

This does not affect the palette.  Use resetColorPalette() for that.
It also doesn't affect the tile data, it's not meant to.



### TextAttributes.resetColorPalette() 

Reset the color palette to the default state.



### TextAttributes.isDefault() 

Test if the current attributes describe unstyled text.


**Returns**: `boolean`, True if the current attributes describe unstyled text.

### TextAttributes.createContainer(opt_textContent) 

Create a DOM container (a span or a text node) with a style to match the
current set of attributes.

This method will create a plain text node if the text is unstyled, or
an HTML span if the text is styled.  Due to lack of monospace wide character
fonts on certain systems (e.g. Chrome OS), we need to put each wide character
in a span of CSS class '.wc-node' which has double column width.
Each vt_tiledata tile is also represented by a span with a single
character, with CSS classes '.tile' and '.tile_<glyph number>'.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| opt_textContent | `string` | | Optional text content for the new container. |

**Returns**: `HTMLNode`, An HTML span or text nodes styled to match the current
    attributes.

### TextAttributes.matchesContainer(obj) 

Tests if the provided object (string, span or text node) has the same
style as this TextAttributes instance.

This indicates that text with these attributes could be inserted directly
into the target DOM node.

For the purposes of this method, a string is considered a text node.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| obj | `string | HTMLNode` | | The object to test. |

**Returns**: `boolean`, True if the provided container has the same style as
    this attributes instance.

### TextAttributes.syncColors(terminalForeground, terminalBackground) 

Updates foreground and background properties based on current indices and
other state.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| terminalForeground | `string` | | The terminal foreground color for use as
    inverse text background. |
| terminalBackground | `string` | | The terminal background color for use as
    inverse text foreground. |


### TextAttributes.containersMatch(obj1, obj2) 

Static method used to test if the provided objects (strings, spans or
text nodes) have the same style.

For the purposes of this method, a string is considered a text node.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| obj1 | `string | HTMLNode` | | An object to test. |
| obj2 | `string | HTMLNode` | | Another object to test. |

**Returns**: `boolean`, True if the containers have the same style.

### TextAttributes.containerIsDefault(obj1) 

Static method to test if a given DOM container represents unstyled text.

For the purposes of this method, a string is considered a text node.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| obj1 | `string | HTMLNode` | | An object to test. |

**Returns**: `boolean`, True if the object is unstyled.

### TextAttributes.nodeWidth(node) 

Static method to get the column width of a node's textContent.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| node | `HTMLElement` | | The HTML element to get the width of textContent
    from. |

**Returns**: `integer`, The column width of the node's textContent.

### TextAttributes.nodeSubstr(node, start, width) 

Static method to get the substr of a node's textContent.  The start index
and substr width are computed in column width.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| node | `HTMLElement` | | The HTML element to get the substr of textContent
    from. |
| start | `integer` | | The starting offset in column width. |
| width | `integer` | | The width to capture in column width. |

**Returns**: `integer`, The extracted substr of the node's textContent.

### TextAttributes.nodeSubstring(node, start, end) 

Static method to get the substring based of a node's textContent.  The
start index of end index are computed in column width.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| node | `HTMLElement` | | The HTML element to get the substr of textContent
    from. |
| start | `integer` | | The starting offset in column width. |
| end | `integer` | | The ending offset in column width. |

**Returns**: `integer`, The extracted substring of the node's textContent.

### TextAttributes.splitWidecharString(str) 

Static method to split a string into contiguous runs of single-width
characters and runs of double-width characters.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| str | `string` | | The string to split. |

**Returns**: `Array`, An array of objects that contain substrings of str, where
    each substring is either a contiguous runs of single-width characters
    or a double-width character.  For object that contains a double-width
    character, its wcNode property is set to true.



* * *








