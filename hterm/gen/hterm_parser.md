[TOC]


# Global





* * *

## Class: Parser
Parses the key definition syntax used for user keyboard customizations.

**source**: `string` , The source string.
**pos**: `number` , The current position.
**ch**: `string` , The character at the current position.
### Parser.parseKeySequence() 

Parse a key sequence.

A key sequence is zero or more of the key modifiers defined in
hterm.Parser.identifiers.modifierKeys followed by a key code.  Key
codes can be an integer or an identifier from
hterm.Parser.identifiers.keyCodes.  Modifiers and keyCodes should be joined
by the dash character.

An asterisk "*" can be used to indicate that the unspecified modifiers
are optional.

For example:
  A: Matches only an unmodified "A" character.
  65: Same as above.
  0x41: Same as above.
  Ctrl-A: Matches only Ctrl-A.
  Ctrl-65: Same as above.
  Ctrl-0x41: Same as above.
  Ctrl-Shift-A: Matches only Ctrl-Shift-A.
  Ctrl-*-A: Matches Ctrl-A, as well as any other key sequence that includes
    at least the Ctrl and A keys.


**Returns**: `Object`, An object with shift, ctrl, alt, meta, keyCode
  properties.

### Parser.parseString(parseState, quote) 

Parse a single or double quoted string.

The current position should point at the initial quote character.  Single
quoted strings will be treated literally, double quoted will process escapes.

TODO(rginda): Variable interpolation.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| parseState | `ParseState` | | Parse a single or double quoted string.

The current position should point at the initial quote character.  Single
quoted strings will be treated literally, double quoted will process escapes.

TODO(rginda): Variable interpolation. |
| quote | `string` | | A single or double-quote character. |

**Returns**: `string`

### Parser.parseEscape() 

Parse an escape code from the current position (which should point to
the first character AFTER the leading backslash.)


**Returns**: `string`

### Parser.parsePattern(pattern) 

Parse the given pattern starting from the current position.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| pattern | `RegExp` | | A pattern representing the characters to span.  MUST
  include the "global" RegExp flag. |

**Returns**: `string`

### Parser.advance(count) 

Advance the current position.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| count | `number` | | Advance the current position. |


### Parser.skipSpace(opt_expect) 

Parses the key definition syntax used for user keyboard customizations.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| opt_expect | `string` | | A list of valid non-whitespace characters to
  terminate on. |

**Returns**: `void`



* * *








