[TOC]


# Global





* * *

### KeyPattern() 

A record of modifier bits and keycode used to define a key binding.

The modifier names are enumerated in the static KeyPattern.modifiers
property below.  Each modifier can be true, false, or "*".  True means
the modifier key must be present, false means it must not, and "*" means
it doesn't matter.




### sortCompare(a, b) 

A compare callback for Array.prototype.sort().

The bindings code wants to be sure to search through the strictest key
patterns first, so that loosely defined patterns have a lower priority than
exact patterns.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| a | `hterm.Keyboard.KeyPattern` | | A compare callback for Array.prototype.sort().

The bindings code wants to be sure to search through the strictest key
patterns first, so that loosely defined patterns have a lower priority than
exact patterns. |
| b | `hterm.Keyboard.KeyPattern` | | A compare callback for Array.prototype.sort().

The bindings code wants to be sure to search through the strictest key
patterns first, so that loosely defined patterns have a lower priority than
exact patterns. |



### match_(The, True) 

Private method used to match this key pattern against other key patterns
or key down events.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| The | `Object` | | object to match. |
| True | `boolean` | | if we should ignore wildcards.  Useful when you want
  to perform and exact match against another key pattern. |



### matchKeyDown(keyDown) 

Return true if the given keyDown object is a match for this key pattern.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| keyDown | `Object` | | An object with a keyCode property and zero or
  more boolean properties representing key modifiers.  These property names
  must match those defined in hterm.Keyboard.KeyPattern.modifiers. |



### matchKeyPattern(keyPattern) 

Return true if the given hterm.Keyboard.KeyPattern is exactly the same as
this one.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| keyPattern | `hterm.Keyboard.KeyPattern` | | Return true if the given hterm.Keyboard.KeyPattern is exactly the same as
this one. |




* * *








