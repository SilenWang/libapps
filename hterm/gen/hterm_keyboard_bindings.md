[TOC]

# Global





* * *

### Bindings() 

A mapping from hterm.Keyboard.KeyPattern to an action.

TODO(rginda): For now this bindings code is only used for user overrides.
hterm.Keyboard.KeyMap still handles all of the built-in key mappings.
It'd be nice if we migrated that over to be hterm.Keyboard.Bindings based.



### clear() 

Remove all bindings.



### addBinding_(keyPattern, action) 

Add a new binding.

Internal API that assumes parsed objects as inputs.
See the public addBinding for more details.

**Parameters**

**keyPattern**: `hterm.Keyboard.KeyPattern`, Add a new binding.

Internal API that assumes parsed objects as inputs.
See the public addBinding for more details.

**action**: `string | function | hterm.Keyboard.KeyAction`, Add a new binding.

Internal API that assumes parsed objects as inputs.
See the public addBinding for more details.



### addBinding(keyPattern, action) 

Add a new binding.

If a binding for the keyPattern already exists it will be overridden.

More specific keyPatterns take precedence over those with wildcards.  Given
bindings for "Ctrl-A" and "Ctrl-*-A", and a "Ctrl-A" keydown, the "Ctrl-A"
binding will match even if "Ctrl-*-A" was created last.

If action is a string, it will be passed through hterm.Parser.parseKeyAction.

For example:
  // Will replace Ctrl-P keystrokes with the string "hiya!".
  addBinding('Ctrl-P', "'hiya!'");
  // Will cancel the keystroke entirely (make it do nothing).
  addBinding('Alt-D', hterm.Keyboard.KeyActions.CANCEL);
  // Will execute the code and return the action.
  addBinding('Ctrl-T', function() {
    console.log('Got a T!');
    return hterm.Keyboard.KeyActions.PASS;
  });

**Parameters**

**keyPattern**: `string | hterm.Keyboard.KeyPattern`, Add a new binding.

If a binding for the keyPattern already exists it will be overridden.

More specific keyPatterns take precedence over those with wildcards.  Given
bindings for "Ctrl-A" and "Ctrl-*-A", and a "Ctrl-A" keydown, the "Ctrl-A"
binding will match even if "Ctrl-*-A" was created last.

If action is a string, it will be passed through hterm.Parser.parseKeyAction.

For example:
  // Will replace Ctrl-P keystrokes with the string "hiya!".
  addBinding('Ctrl-P', "'hiya!'");
  // Will cancel the keystroke entirely (make it do nothing).
  addBinding('Alt-D', hterm.Keyboard.KeyActions.CANCEL);
  // Will execute the code and return the action.
  addBinding('Ctrl-T', function() {
    console.log('Got a T!');
    return hterm.Keyboard.KeyActions.PASS;
  });

**action**: `string | function | hterm.Keyboard.KeyAction`, Add a new binding.

If a binding for the keyPattern already exists it will be overridden.

More specific keyPatterns take precedence over those with wildcards.  Given
bindings for "Ctrl-A" and "Ctrl-*-A", and a "Ctrl-A" keydown, the "Ctrl-A"
binding will match even if "Ctrl-*-A" was created last.

If action is a string, it will be passed through hterm.Parser.parseKeyAction.

For example:
  // Will replace Ctrl-P keystrokes with the string "hiya!".
  addBinding('Ctrl-P', "'hiya!'");
  // Will cancel the keystroke entirely (make it do nothing).
  addBinding('Alt-D', hterm.Keyboard.KeyActions.CANCEL);
  // Will execute the code and return the action.
  addBinding('Ctrl-T', function() {
    console.log('Got a T!');
    return hterm.Keyboard.KeyActions.PASS;
  });



### addBindings(map) 

Add multiple bindings at a time using a map of {string: string, ...}

This uses hterm.Parser to parse the maps key into KeyPatterns, and the
map values into {string|function|KeyAction}.

For example:
 {
   // Will replace Ctrl-P keystrokes with the string "hiya!".
   'Ctrl-P': "'hiya!'",
   // Will cancel the keystroke entirely (make it do nothing).
   'Alt-D': hterm.Keyboard.KeyActions.CANCEL,
 }

**Parameters**

**map**: `Object`, Add multiple bindings at a time using a map of {string: string, ...}

This uses hterm.Parser to parse the maps key into KeyPatterns, and the
map values into {string|function|KeyAction}.

For example:
 {
   // Will replace Ctrl-P keystrokes with the string "hiya!".
   'Ctrl-P': "'hiya!'",
   // Will cancel the keystroke entirely (make it do nothing).
   'Alt-D': hterm.Keyboard.KeyActions.CANCEL,
 }



### getBinding(keyDown) 

Return the binding that is the best match for the given keyDown record,
or null if there is no match.

**Parameters**

**keyDown**: `Object`, An object with a keyCode property and zero or
  more boolean properties representing key modifiers.  These property names
  must match those defined in hterm.Keyboard.KeyPattern.modifiers.




* * *










