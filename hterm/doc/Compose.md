# Composition

IMEs and VKs are funky.

## Unicode Input Mode

If you press `Ctrl+Shift+U 48 Enter`.

This will insert the letter `H`.

You get the following event stream.
All events have:

```js
altKey: false
bubbles: true
cancelable: true
charCode: 0
composed: true
defaultPrevented: false
detail: 0
eventPhase: 3
metaKey: false
which: <same as keyCode>
```

^ Description     ^ Event Name        ^ Object           ^ code(*)     ^ Data  ^ ctrlKey ^ shiftKey ^ isComposing ^ key          ^ keyCode ^
|-----------------|-------------------|------------------|-------------|-------|---------|----------|-------------|--------------|---------|
| Press Control   | keydown           | KeyboardEvent    | ControlLeft |       | true    | false    | false       | Control      | 17      |
| Press Shift     | keydown           | KeyboardEvent    | ShiftLeft   |       | true    | true     | false       | Shift        | 16      |
| Press u         | keydown           | KeyboardEvent    | <Compose>   |       | false   | false    | false       | Unidentified | 229     |
|                 | compositionstart  | CompositionEvent ||              ""    |
|                 | compositionupdate | CompositionEvent ||              "u"   |
| Release u       | keyup             | KeyboardEvent    | KeyU               || true    | true     | true        | U            | 85      |
| Release Shift   |
| Release Control |
| Press 4         | keydown           | KeyboardEvent    | <Compose>   |       | false   | false    | true        | Unidentified | 229     |
|                 | compositionupdate | CompositionEvent ||              "u4"  |
|                 | keyup             | KeyboardEvent    | Digit4             || false   | false    | true        | 4            | 52      |
| Press 8         | keydown           | KeyboardEvent    | <Compose>          || false   | false    | true        | Unidentified | 229     |
|                 | compositionupdate | CompositionEvent ||              "u48" |
|                 | keyup             | KeyboardEvent    | Digit8             || false   | false    | true        | 8            | 56      |
| Press Enter     | keydown           | KeyboardEvent    | <Compose>          || false   | false    | true        | Unidentified | 229     |
|                 | compositionupdate | CompositionEvent ||              ""    |
|                 | textinput         | TextEvent        ||              ""    |
|                 | compositionend    | CompositionEvent ||              ""    |
|                 | keydown           | KeyboardEvent    | <Compose>   |       | false   | false    | false       | Unidentified | 229     |
|                 | textinput         | TextEvent        ||              "H"   |

* Code: The `code` field is actually `""` for the compose key.
  The table uses `<Compose>` just to make it easier on the reader.

## Japanase IME

If you press `k a Enter`.

Will insert `か`.

^ Description     ^ Event Name        ^ Object           ^ code(*)     ^ Data  ^ ctrlKey ^ shiftKey ^ isComposing ^ key          ^ keyCode ^
|-----------------|-------------------|------------------|-------------|-------|---------|----------|-------------|--------------|---------|
| Press k         | keydown           | KeyboardEvent    | <Compose>          || false   | false    | false       | Unidentified | 229     |
|                 | compositionstart  | CompositionEvent ||              ""    |
|                 | compositionupdate | CompositionEvent ||              "k"   |
| Release k       | keyup             | KeyboardEvent    | KeyK               || false   | false    | true        | k            | 75      |
| Press a         | keydown           | KeyboardEvent    | <Compose>          || false   | false    | true        | Unidentified | 229     |
|                 | compositionupdate | CompositionEvent ||              "か"  |
| Release a       | keyup             | KeyboardEvent    | KeyA        |       | false   | false    | true        | a            | 65      |
| Press Enter     | keydown           | KeyboardEvent    |             |       | false   | false    | true        | Unidentified | 229     |
|                 | compositionupdate | CompositionEvent ||              "か"  |
|                 | textinput         | TextEvent        ||              "か"  |
|                 | compositionend    | CompositionEvent ||              "か"  |
|                 | keydown           | KeyboardEvent    | <Compose>   |       | false   | false    | false       | Unidentified | 229     |
