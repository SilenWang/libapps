[TOC]

# Overview

This class represents a single terminal screen full of text.

It maintains the current cursor position and has basic methods for text
insert and overwrite, and adding or removing rows from the screen.

This class has no knowledge of the scrollback buffer.

The number of rows on the screen is determined only by the number of rows
that the caller inserts into the screen.  If a caller wants to ensure a
constant number of rows on the screen, it's their responsibility to remove a
row for each row inserted.

The screen width, in contrast, is enforced locally.


In practice...
- The hterm.Terminal class holds two hterm.Screen instances.  One for the
primary screen and one for the alternate screen.

- The html.Screen class only cares that rows are HTMLElements.  In the
larger context of hterm, however, the rows happen to be displayed by an
hterm.ScrollPort and have to follow a few rules as a result.  Each
row must be rooted by the custom HTML tag 'x-row', and each must have a
rowIndex property that corresponds to the index of the row in the context
of the scrollback buffer.  These invariants are enforced by hterm.Terminal
because that is the class using the hterm.Screen in the context of an
hterm.ScrollPort.

# Global





* * *

### Screen(opt_columnCount) 

Create a new screen instance.

The screen initially has no rows and a maximum column count of 0.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| opt_columnCount | `integer` | | The maximum number of columns for this
   screen.  See insertString() and overwriteString() for information about
   what happens when too many characters are added too a row.  Defaults to
   0 if not provided. |



### getSize() 

Return the screen size as an hterm.Size object.


**Returns**: `hterm.Size`, hterm.Size object representing the current number
    of rows and columns in this screen.


### getHeight() 

Return the current number of rows in this screen.


**Returns**: `integer`, The number of rows in this screen.


### getWidth() 

Return the current number of columns in this screen.


**Returns**: `integer`, The number of columns in this screen.


### setColumnCount(count) 

Set the maximum number of columns per row.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| count | `integer` | | The maximum number of columns per row. |



### shiftRow() 

Remove the first row from the screen and return it.


**Returns**: `HTMLElement`, The first row in this screen.


### shiftRows(count) 

Remove rows from the top of the screen and return them as an array.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| count | `integer` | | The number of rows to remove. |

**Returns**: `Array.&lt;HTMLElement&gt;`, The selected rows.


### unshiftRow(The) 

Insert a row at the top of the screen.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| The | `HTMLElement` | | row to insert. |



### unshiftRows(The) 

Insert rows at the top of the screen.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| The | `Array.&lt;HTMLElement&gt;` | | rows to insert. |



### popRow() 

Remove the last row from the screen and return it.


**Returns**: `HTMLElement`, The last row in this screen.


### popRows(count) 

Remove rows from the bottom of the screen and return them as an array.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| count | `integer` | | The number of rows to remove. |

**Returns**: `Array.&lt;HTMLElement&gt;`, The selected rows.


### pushRow(The) 

Insert a row at the bottom of the screen.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| The | `HTMLElement` | | row to insert. |



### pushRows(The) 

Insert rows at the bottom of the screen.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| The | `Array.&lt;HTMLElement&gt;` | | rows to insert. |



### insertRow(The) 

Insert a row at the specified column of the screen.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| The | `HTMLElement` | | row to insert. |



### insertRows(The) 

Insert rows at the specified column of the screen.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| The | `Array.&lt;HTMLElement&gt;` | | rows to insert. |



### removeRow() 

Remove a last row from the specified column of the screen and return it.


**Returns**: `HTMLElement`, The selected row.


### removeRows(count) 

Remove rows from the bottom of the screen and return them as an array.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| count | `integer` | | The number of rows to remove. |

**Returns**: `Array.&lt;HTMLElement&gt;`, The selected rows.


### invalidateCursorPosition() 

Invalidate the current cursor position.

This sets this.cursorPosition to (0, 0) and clears out some internal
data.

Attempting to insert or overwrite text while the cursor position is invalid
will raise an obscure exception.




### clearCursorRow() 

Clear the contents of the cursor row.




### commitLineOverflow() 

Mark the current row as having overflowed to the next line.

The line overflow state is used when converting a range of rows into text.
It makes it possible to recombine two or more overflow terminal rows into
a single line.

This is distinct from the cursor being in the overflow state.  Cursor
overflow indicates that printing at the cursor position will commit a
line overflow, unless it is preceded by a repositioning of the cursor
to a non-overflow state.




### setCursorPosition(row, column) 

Relocate the cursor to a give row and column.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| row | `integer` | | The zero based row. |
| column | `integer` | | The zero based column. |



### syncSelectionCaret() 

Set the provided selection object to be a caret selection at the current
cursor position.




### splitNode_(node, offset) 

Split a single node into two nodes at the given offset.

For example:
Given the DOM fragment '<div><span>Hello World</span></div>', call splitNode_
passing the span and an offset of 6.  This would modifiy the fragment to
become: '<div><span>Hello </span><span>World</span></div>'.  If the span
had any attributes they would have been copied to the new span as well.

The to-be-split node must have a container, so that the new node can be
placed next to it.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| node | `HTMLNode` | | The node to split. |
| offset | `integer` | | The offset into the node where the split should
    occur. |



### maybeClipCurrentRow() 

Ensure that text is clipped and the cursor is clamped to the column count.




### insertString() 

Insert a string at the current character position using the current
text attributes.

You must call maybeClipCurrentRow() after in order to clip overflowed
text and clamp the cursor.

It is also up to the caller to properly maintain the line overflow state
using hterm.Screen..commitLineOverflow().




### overwriteString() 

Overwrite the text at the current cursor position.

You must call maybeClipCurrentRow() after in order to clip overflowed
text and clamp the cursor.

It is also up to the caller to properly maintain the line overflow state
using hterm.Screen..commitLineOverflow().




### deleteChars(count) 

Forward-delete one or more characters at the current cursor position.

Text to the right of the deleted characters is shifted left.  Only affects
characters on the same row as the cursor.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| count | `integer` | | The column width of characters to delete.  This is
    clamped to the column width minus the cursor column. |

**Returns**: `integer`, The column width of the characters actually deleted.


### getLineStartRow_(row) 

Finds first X-ROW of a line containing specified X-ROW.
Used to support line overflow.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| row | `Node` | | X-ROW to begin search for first row of line. |

**Returns**: `Node`, The X-ROW that is at the beginning of the line.


### getLineText_(row) 

Gets text of a line beginning with row.
Supports line overflow.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| row | `Node` | | First X-ROW of line. |

**Returns**: `string`, Text content of line.


### getXRowAncestor_(node) 

Returns X-ROW that is ancestor of the node.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| node | `Node` | | Node to get X-ROW ancestor for. |

**Returns**: `Node`, X-ROW ancestor of node, or null if not found.


### getPositionWithOverflow_(row, node, offset) 

Returns position within line of character at offset within node.
Supports line overflow.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| row | `Node` | | X-ROW at beginning of line. |
| node | `Node` | | Node to get position of. |
| offset | `integer` | | Offset into node. |

**Returns**: `integer`, Position within line of character at offset within node.


### getPositionWithinRow_(row, node, offset) 

Returns position within row of character at offset within node.
Does not support line overflow.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| row | `Node` | | X-ROW to get position within. |
| node | `Node` | | Node to get position for. |
| offset | `integer` | | Offset within node to get position for. |

**Returns**: `integer`, Position within row of character at offset within node.


### getNodeAndOffsetWithOverflow_(row, position) 

Returns the node and offset corresponding to position within line.
Supports line overflow.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| row | `Node` | | X-ROW at beginning of line. |
| position | `integer` | | Position within line to retrieve node and offset. |

**Returns**: `Array`, Two element array containing node and offset respectively.


### getNodeAndOffsetWithinRow_(row, position) 

Returns the node and offset corresponding to position within row.
Does not support line overflow.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| row | `Node` | | X-ROW to get position within. |
| position | `integer` | | Position within row to retrieve node and offset. |

**Returns**: `Array`, Two element array containing node and offset respectively.


### setRange_(row, start, end, range) 

Returns the node and offset corresponding to position within line.
Supports line overflow.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| row | `Node` | | X-ROW at beginning of line. |
| start | `integer` | | Start position of range within line. |
| end | `integer` | | End position of range within line. |
| range | `Range` | | Range to modify. |



### expandSelection(selection) 

Expands selection to surround URLs.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| selection | `Selection` | | Selection to expand. |




* * *








