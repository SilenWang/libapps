[TOC]

Functions
=========


###[Bindings](hterm_keyboard_bindings.md):
A mapping from hterm.Keyboard.KeyPattern to an action.

TODO(rginda): For now this bindings code is only used for user overrides.
hterm.Keyboard.KeyMap still handles all of the built-in key mappings.
It&#39;d be nice if we migrated that over to be hterm.Keyboard.Bindings based. (in [..&#x2F;js&#x2F;hterm_keyboard_bindings.js](../js/hterm_keyboard_bindings.js))



###[addBinding](hterm_keyboard_bindings.md):
Add a new binding.

If a binding for the keyPattern already exists it will be overridden.

More specific keyPatterns take precedence over those with wildcards.  Given
bindings for &quot;Ctrl-A&quot; and &quot;Ctrl-*-A&quot;, and a &quot;Ctrl-A&quot; keydown, the &quot;Ctrl-A&quot;
binding will match even if &quot;Ctrl-*-A&quot; was created last.

If action is a string, it will be passed through hterm.Parser.parseKeyAction. (in [..&#x2F;js&#x2F;hterm_keyboard_bindings.js](../js/hterm_keyboard_bindings.js))



###[addBinding_](hterm_keyboard_bindings.md):
Add a new binding.

Internal API that assumes parsed objects as inputs.
See the public addBinding for more details. (in [..&#x2F;js&#x2F;hterm_keyboard_bindings.js](../js/hterm_keyboard_bindings.js))



###[addBindings](hterm_keyboard_bindings.md):
Add multiple bindings at a time using a map of {string: string, ...}

This uses hterm.Parser to parse the maps key into KeyPatterns, and the
map values into {string|function|KeyAction}.

For example:
 {
   &#x2F;&#x2F; Will replace Ctrl-P keystrokes with the string &quot;hiya!&quot;.
   &#39;Ctrl-P&#39;: &quot;&#39;hiya!&#39;&quot;,
   &#x2F;&#x2F; Will cancel the keystroke entirely (make it do nothing).
   &#39;Alt-D&#39;: hterm.Keyboard.KeyActions.CANCEL,
 } (in [..&#x2F;js&#x2F;hterm_keyboard_bindings.js](../js/hterm_keyboard_bindings.js))



###[clear](hterm_keyboard_bindings.md):
Remove all bindings. (in [..&#x2F;js&#x2F;hterm_keyboard_bindings.js](../js/hterm_keyboard_bindings.js))



###[getBinding](hterm_keyboard_bindings.md):
Return the binding that is the best match for the given keyDown record,
or null if there is no match. (in [..&#x2F;js&#x2F;hterm_keyboard_bindings.js](../js/hterm_keyboard_bindings.js))





Classes
=======


