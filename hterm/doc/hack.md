```
                            .--~~~~~~~~~~~~~------.
                           /--===============------\
                           | |```````````````|     |
                           | |               |     |
                           | |      >_<      |     |
                           | |               |     |
                           | |_______________|     |
                           |                   ::::|
                           '======================='
                           //-'-'-'-'-'-'-'-'-'-'-\\
                          //_'_'_'_'_'_'_'_'_'_'_'_\\
                          [-------------------------]
                          \_________________________/


                            hterm Developer Guide
```

[TOC]

# Introduction

hterm is a JavaScript based terminal emulator that can be embedded in Chrome
web applications.  It almost works in Firefox, but depends on a small number
of changes that haven't been merged yet.

See [/HACK.md](/HACK.md) for general information about working with the source
control setup.

# Building the distributables

The `./bin/mkdist.sh` script can be used to generate the `./dist` directory,
which contains the hterm library source concatenated into
`./dist/js/hterm_all.js`.  This is the file you should copy into your own
projects.

# Coding Style

See the [libapps hacking document](../../HACK.md) for details.

# Tests

The `./bin/load_tests.sh` script can be used to launch a new instance of Chrome
in an isolated profile, with the necessary command line arguments, and load the
hterm test cases.  Test results will appear in the JavaScript console.

You can re-run the tests by reloading the web page as long as you haven't made
changes to `hterm/concat/hterm_resources.concat`.  If you *do* change resources,
run `./bin/mkdist.sh` to re-create them.

# Debugging escape sequences

The `./bin/vtscope.py` script can be used to step through a pre-recorded VT
session on multiple terminals.  This is extremely useful for finding and
debugging how hterm responds to terminal escape sequences.

The idea is that you record (using the `script` utility on your Unix-like
system) a terminal session that doesn't seem to be working right.  You can then
play that recording back through vtscope.py.  Vtscope.py has the ability to
play back simultaneously into two or more terminals.

When the two terminals start to diverge (say, the cursor moved to 0,0 in xterm,
but somewhere else in hterm) you know where the trouble is.  You can also say
what *should* have happened based on what xterm did.

You can try it out with some of the pre-recorded test data.

First start vtscope.py...

    $ cd libapps/hterm/bin
    $ ./vtscope.py

Tell vtscope to wait for two clients...

    vtscope> accept 2

Then open Secure Shell, and log in to the machine with the hterm source.  Start
the netcat utility with `nc 127.0.0.1 8383`.  (If you don't have netcat, get
it.)

Next, launch some other terminal (say, xterm) on the same machine.  Start netcat
again with the same command line.

Now you can load a recorded terminal session in vtscope...

    vtscope> open ../test_data/vttest-01.log

And start stepping through the escape sequences...

    vtscope> step
    vtscope> step
    vtscope> step

You should see the two connected terminals changing in lock-step as they
receive the escape sequences.

If you're going to hand-edit your test data in emacs, don't forget to add...

     # -*- coding: no-conversion -*-

...as the first line of the file (using vi, of course).  Otherwise emacs will
likely munge your escape sequences the first time you save.

Check out the comments in `./bin/vtscope.py` for some more tricks.

# Source Layout

The vast majority of the code here lives under [js/].

* [audio/]: Audio files (e.g. the bell alert).
* [bin/]: Tools for building/testing hterm.
* concat/: Compiled output of other projects we use.
* dist/: Builds of the hterm for integration with other projects.
* [doc/]: Documentation files.
* [etc/]: Scripts/snippets for hterm users to leverage terminal features.
* [examples/]: Example projects using hterm.
* [html/]:
  * [hterm_test.html]: Run all available unittests.
* [images/]: Image files (e.g. notification icons).
* [js/]: The majority of relevant code for hterm.
  * See the section below.
* [test_data/]: Various test data and helper scripts.

## JavaScript Source Layout

* Core logic
  * [hterm.js]: Global inititalization, utility functions & classes.
  * [hterm_screen.js]: The currently visible screen.
  * [hterm_scrollport.js]: A viewport into the buffer that builds the screen.
  * [hterm_terminal.js]: The central `Terminal` object.
  * [hterm_terminal_io.js]: The IO object for writing data into the Terminal
    from the user and the connected process.
  * [hterm_vt.js]: Core processing of escape/control sequences.

* Keyboard related code
  * [hterm_keyboard.js]: Central object for capturing and processing user input.
  * [hterm_keyboard_bindings.js]: Helper for binding keypresses (via
    keypatterns) to actions.
  * [hterm_keyboard_keymap.js]: Default keyboard map (e.g. what happens when you
    press X, Ctrl-X, Alt-X, etc...).
  * [hterm_keyboard_keypattern.js]: Helper for matching keyboard bindings.
  * [hterm_parser.js]: Simple parser for handling keyboard bindings.
  * [hterm_parser_identifiers.js]: Constants for the parser code (such as
    keyboard key names and actions).

* Supplementary modules
  * [hterm_options.js]: Internal runtime settings for the `Terminal` object.
  * [hterm_preference_manager.js]: Manager for user preferences.
  * [hterm_pubsub.js]: Helper for managing custom events.
  * [hterm_text_attributes.js]: Helpers for sections of text with different
    attributes (e.g. colors, bold, italics, etc...).
  * [hterm_vt_character_map.js]: Code related to character map translations
    ([SCS]).  Probably safe to ignore as it's unused by default.

* Testing related code
  * [hterm_test.js]: Main unittest runner logic.  Locates & runs all tests.
  * `hterm_mock_*.js`: Various object mocks to simplify unittests.
  * `*_tests.js`: Each module has a corresponding set of unittests.  The
    filename follows the convention of adding `_tests`.  e.g. `hterm_tests.js`
    contains the tests for `hterm.js`.

# JS Life cycle

The [hterm.js] code will initialize defaults for the various objects.  You can
override them yourself (such as setting up `hterm.defaultStorage`) before you
instantiate anything.

An `hterm.Terminal` instance is created and initialization code attached to
`onTerminalReady`.  That callback creates a new `hterm.Terminal.IO` object by
calling `this.io.push`, and then binding its callbacks.  Finally the terminal
is attached to the DOM via a call to `decorate`.  The terminal is now ready to
accept data.

In order for the terminal itself to handle keyboard shortcuts and such, a call
to `installKeyboard` is made.  This binds all the relevant input callbacks to
be captured by hterm.  It will handle things like pressing "X" and "Ctrl-X" and
sending the resulting data to the IO object.

At this point, all data runs through the IO object created earlier.  When the
user inputs text (typing on the keyboard, pasting, etc...), the IO callbacks
are called such as `sendString` and `onVTKeystroke`.  The data is then sent to
the remote process (via network socket/whatever).  When new data is available
from the remote process, it is passed to the IO object via the `print` or
`println` functions.  The logic to communicate with the remote process is left
entirely in the hands of the developer and is outside the scope of hterm.

Drilling down a bit, user input is processed first by `hterm.Keyboard`.  It
looks up the keypress in `hterm.Keyboard.KeyMap` (for the default action), and
the keybindings in `hterm.Keyboard.Bindings` (for user/custom actions).  The
resolved action is then performed.  If it expands into text (as most do), it
is sent to the IO object callbacks (`sendString` and `onVTKeystroke`).  Or it
might trigger an action in which case it is called.

When data is printed to the IO object, it is sent to the terminal's VT layer to
be interpreted (control sequences and such).

As new lines are generated in the VT layer, they're sent to `hterm.Terminal`
which adds to the active `hterm.Screen`, and any excess lines are moved to the
terminal's scrollback.  When the user scrolls the output, `hterm.ScrollPort`
loads rows on the fly from `hterm.Terminal` (as a "RowProvider").

## Composition Events / IME Handling

Composition events are used when inputting text by methods other than simple
keyboard presses.  These are used by things like the virtual keyboard (e.g. on
phones or tablets), or more complicated scripts that need [IMEs][IME] in order
to type (e.g. Chinese, Japanese, and Korean users).  Unlike the basic keyboard
handler (where a single keypress represents a single character), more elaborate
support is necessary to get it right.  This is due to the nature of "composing"
the intermediate content before actually wanting to enter it (i.e. to send or
dispatch it to the terminal).  For more details on the web aspects, consult the
[W3C specification for Composition Events](https://w3c.github.io/uievents/#events-compositionevents).
Here we'll just cover the hterm-specific implementation details and any other
various notes that we've accumulated.

### Current Implementation


### Notes

These notes were taken from Chrome 65 running on Linux using [IBus] and the
[Anthy] Japanese IME.

Composition events are only fired when the focused element is editable.  That
means the element normally accepts input (e.g. [textarea]) or the
[contenteditable] attribute was enabled on it.  If a non-editable element is
focused, then the IME will never show up, and the events never fire, so there's
no way to capture or play around with things.  It means we have to be careful
to make sure that, when the overal terminal is focused (from the perspective of
the user), the specific element configured to process composition events never
loses focus (from the perspective of the Web/JS runtime).

Since these events bubble, the focused element does not need to be the one to
handle the events directly.

IMEs follow the caret (i.e. the blinking cursor in text boxes that indicate
where new content will be inserted) rather than the focused element.  Normally
the caret is inside the focused element, but it is possible (such as via the
[Selection] API and the [Selection.collapse] function) to move the caret to a
different element without changing the focused element.  If the element where
the caret is positioned is not editable, then it would seem likethe IME stopped
working.  Checking the [document.activeElement] will still show the focused
element, not the element where the caret is positioned.

When processing a [compositionstart] event, changing the focus doesn't seem to
work properly.  The new target element receives the start and update events (and
its content) OK, but the next update event clears the content.  Might be due to
the IME itself, but either way, it's unreliable for us.

When it comes to the display of the focused element, it has to be in the DOM,
and the [CSS display] cannot be set to `none`.  However, you can play around
with other aspects to effectively "hide" the input from the user.  For example,
set the [CSS opacity] to `0`.  Or set the [CSS position] to `absolute` and then
set the [CSS left] or [CSS top] to really large negative values so they don't
render in the active viewport.  You can also modify these properties and move
the element around during the [compositionstart] event (unlike changing focus;
see above) so that the element is visible to the user only when necessary.  Then
"hide" the element again when [compositionend] fires.

When dealing with input elements (i.e. elements that are normally editable and
accept inputs e.g. [textarea]), setting the [contenteditable] attribute might
lead to unepxected behavior: not only does the `value` property contain the text
the user entered, but so does the `textContent` property (because the user had
"edited" the content).  So when handling the [compositionend] event, if you want
to clear the result after processing it, you need to clear both properties (i.e.
set them to `''`).

While IMEs emit composition events when they need to compose ambiguous inputs,
if the keypress is unambiguous, no composition event will be fired.  Only the
[beforeinput] and [input] (and the non-standard [textInput] which didn't make
the final version) events will fire when the text is actually inserted.  For
example, with Japanese IMEs like [Anthy] pressing "a" will trigger composition
events as the user selects between あ, ア, or various kanji, while pressing the
spacebar will emit a wide space `　` and trigger input events only.  Thus you
will need to monitor both sets of events if you want to capture all user inputs.

Monitoring input events in addition to composition events might lead to another
unexpected situation: input events fire in parallel to composition events, even
while doing the composition itself.  In order to differentiate between input
events you care about (i.e. "final" events where the input is actually generated
in the element), you can check the [isComposing] property of the event.  It will
be set only during composition in which case you can quickly ignore the input.

If you're monitoring keyboard events (e.g. [keyup], [keydown], and [keypress]),
you'll notice that they also fire in parallel to composition events.  You can
also check [isComposing] to filter out events you don't care about.

Note that [keypress] does not fire while using IMEs, only [keyup] and [keydown].
While [keyup] will largely function the same, [keydown] does not correspond to
the specific key pressed.  Instead it will say the `Compose` key was pressed
(with `keyCode` of `229`).  This applies both to composition and inputs; see the
section above talking about ambiguous inputs "a" vs unambiguous spacebar.

The W3C's [Keyboard Event Viewer](https://w3c.github.io/uievents/tools/key-event-viewer.html)
can be very helpful in checking out the sequence of events when using different
IMEs and keyboards.

[audio/]: ../audio/
[bin/]: ../bin/
[doc/]: ../doc/
[etc/]: ../etc/
[examples/]: ../examples/
[html/]: ../html/
[images/]: ../images/
[js/]: ../js/
[test_data/]: ../test_data/

[hterm_test.html]: ../html/hterm_test.html

[hterm.js]: ../js/hterm.js
[hterm_frame.js]: ../js/hterm_frame.js
[hterm_keyboard.js]: ../js/hterm_keyboard.js
[hterm_keyboard_bindings.js]: ../js/hterm_keyboard_bindings.js
[hterm_keyboard_keymap.js]: ../js/hterm_keyboard_keymap.js
[hterm_keyboard_keypattern.js]: ../js/hterm_keyboard_keypattern.js
[hterm_mock_notification.js]: ../js/hterm_mock_notification.js
[hterm_mock_row_provider.js]: ../js/hterm_mock_row_provider.js
[hterm_options.js]: ../js/hterm_options.js
[hterm_parser.js]: ../js/hterm_parser.js
[hterm_parser_identifiers.js]: ../js/hterm_parser_identifiers.js
[hterm_parser_tests.js]: ../js/hterm_parser_tests.js
[hterm_preference_manager.js]: ../js/hterm_preference_manager.js
[hterm_pubsub.js]: ../js/hterm_pubsub.js
[hterm_pubsub_tests.js]: ../js/hterm_pubsub_tests.js
[hterm_screen.js]: ../js/hterm_screen.js
[hterm_screen_tests.js]: ../js/hterm_screen_tests.js
[hterm_scrollport.js]: ../js/hterm_scrollport.js
[hterm_scrollport_tests.js]: ../js/hterm_scrollport_tests.js
[hterm_terminal.js]: ../js/hterm_terminal.js
[hterm_terminal_tests.js]: ../js/hterm_terminal_tests.js
[hterm_terminal_io.js]: ../js/hterm_terminal_io.js
[hterm_terminal_io_tests.js]: ../js/hterm_terminal_io_tests.js
[hterm_test.js]: ../js/hterm_test.js
[hterm_tests.js]: ../js/hterm_tests.js
[hterm_text_attributes.js]: ../js/hterm_text_attributes.js
[hterm_text_attributes_tests.js]: ../js/hterm_text_attributes_tests.js
[hterm_vt_canned_tests.js]: ../js/hterm_vt_canned_tests.js
[hterm_vt_character_map.js]: ../js/hterm_vt_character_map.js
[hterm_vt_character_map_tests.js]: ../js/hterm_vt_character_map_tests.js
[hterm_vt.js]: ../js/hterm_vt.js
[hterm_vt_tests.js]: ../js/hterm_vt_tests.js

[beforeinput]: https://developer.mozilla.org/en-US/docs/Web/Events/beforeinput
[compositionstart]: https://developer.mozilla.org/en-US/docs/Web/Events/compositionstart
[compositionupdate]: https://developer.mozilla.org/en-US/docs/Web/Events/compositionupdate
[compositionend]: https://developer.mozilla.org/en-US/docs/Web/Events/compositionend
[contenteditable]: https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/contenteditable
[document.activeElement]: https://developer.mozilla.org/en-US/docs/Web/API/Document/activeElement
[input]: https://developer.mozilla.org/en-US/docs/Web/Events/input
[isComposing]: https://developer.mozilla.org/en-US/docs/Web/API/InputEvent/isComposing
[keydown]: https://developer.mozilla.org/en-US/docs/Web/Events/keydown
[keypress]: https://developer.mozilla.org/en-US/docs/Web/Events/keypress
[keyup]: https://developer.mozilla.org/en-US/docs/Web/Events/keyup
[Selection]: https://developer.mozilla.org/en-US/docs/Web/API/Selection
[Selection.collapse]: https://developer.mozilla.org/en-US/docs/Web/API/Selection/collapse
[textarea]: https://developer.mozilla.org/en-US/docs/Web/API/HTMLTextAreaElement
[textInput]: https://w3c.github.io/uievents/TR.html#changes-drafts

[CSS display]: https://developer.mozilla.org/en-US/docs/Web/CSS/display
[CSS left]: https://developer.mozilla.org/en-US/docs/Web/CSS/left
[CSS opacity]: https://developer.mozilla.org/en-US/docs/Web/CSS/opacity
[CSS position]: https://developer.mozilla.org/en-US/docs/Web/CSS/position
[CSS top]: https://developer.mozilla.org/en-US/docs/Web/CSS/top

[Anthy]: https://en.wikipedia.org/wiki/Anthy
[IBus]: https://github.com/ibus/ibus
[IME]: https://en.wikipedia.org/wiki/Input_method
[SCS]: ./ControlSequences.md#SCS
