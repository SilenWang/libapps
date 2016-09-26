[TOC]

# Overview

Declares the hterm.* namespace and some basic shared utilities
that are too small to deserve dedicated files.

# Global





* * *

### getClientSize() 

Return decimal { width, height } for a given dom node.




### getClientWidth() 

Return decimal width for a given dom node.




### getClientHeight() 

Return decimal height for a given dom node.




### copySelectionToClipboard(The) 

Copy the current selection to the system clipboard.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| The | `HTMLDocument` | | document with the selection to copy. |



### pasteFromClipboard(The) 

Paste the system clipboard into the element with focus.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| The | `HTMLDocument` | | document to paste into. |



### Size(width, height) 

Constructor for a hterm.Size record.

Instances of this class have public read/write members for width and height.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| width | `integer` | | The width of this record. |
| height | `integer` | | The height of this record. |



### resize(width, height) 

Adjust the width and height of this record.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| width | `integer` | | The new width of this record. |
| height | `integer` | | The new height of this record. |



### clone() 

Return a copy of this record.


**Returns**: `hterm.Size`, A new hterm.Size instance with the same width and
height.


### setTo(that) 

Set the height and width of this instance based on another hterm.Size.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| that | `hterm.Size` | | The object to copy from. |



### equals(that) 

Test if another hterm.Size instance is equal to this one.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| that | `hterm.Size` | | The other hterm.Size instance. |

**Returns**: `boolean`, True if both instances have the same width/height, false
    otherwise.


### toString() 

Return a string representation of this instance.


**Returns**: `string`, A string that identifies the width and height of this
    instance.


### RowCol(row, column, opt_overflow) 

Constructor for a hterm.RowCol record.

Instances of this class have public read/write members for row and column.

This class includes an 'overflow' bit which is use to indicate that the an
attempt has been made to move the cursor column passed the end of the
screen.  When this happens we leave the cursor column set to the last column
of the screen but set the overflow bit.  In this state cursor movement
happens normally, but any attempt to print new characters causes a cr/lf
first.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| row | `integer` | | The row of this record. |
| column | `integer` | | The column of this record. |
| opt_overflow | `boolean` | | Optional boolean indicating that the RowCol
    has overflowed. |



### move(row, column, opt_overflow) 

Adjust the row and column of this record.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| row | `integer` | | The new row of this record. |
| column | `integer` | | The new column of this record. |
| opt_overflow | `boolean` | | Optional boolean indicating that the RowCol
    has overflowed. |



### clone() 

Return a copy of this record.


**Returns**: `hterm.RowCol`, A new hterm.RowCol instance with the same row and
column.


### setTo(that) 

Set the row and column of this instance based on another hterm.RowCol.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| that | `hterm.RowCol` | | The object to copy from. |



### equals(that) 

Test if another hterm.RowCol instance is equal to this one.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| that | `hterm.RowCol` | | The other hterm.RowCol instance. |

**Returns**: `boolean`, True if both instances have the same row/column, false
    otherwise.


### toString() 

Return a string representation of this instance.


**Returns**: `string`, A string that identifies the row and column of this
    instance.



* * *








