[TOC]

# hterm Control Sequences

Like every terminal out there, hterm supports a number of standard (and perhaps
not so standard) control/escape sequences.  This doc outlines hterm's position
on everything -- things that are supported, things that will never be supported,
etc...

It's not meant to be a comprehensive guide to a terminal.  For that, please see
the [References] section.

Parsing of these sequences are contained entirely in [hterm_vt.js], and the
character maps are defined in [hterm_vt_character_map.js].

For TBD entries, it means we haven't put in the work to implement the feature
yet, but we generally wouldn't be adverse to adding it.  Or we haven't quite
figured out how best to do so.

Similarly for characters marked as *Passed thru* -- we might do something with
them in the future, but currently we just print it.

## General Guidelines

We aim to be compliant with:

* [ECMA-35] (*Character Code Structure and Extension Techniques*): covers some
  fundamentals related to character sets, the notions of [C0], [C1], [G0],
  etc... (but not their contents), and how escape sequences work (but not what
  they mean).
* [ECMA-43] (*8-bit Coded Character Set Structure and Rules*): Builds on top of
  [ECMA-35] by defining the character sets (e.g. 0x40 == @).
* [ECMA-48] (*Control Functions for Coded Character Sets*): Builds on top of
  [ECMA-35] by defining many of the common escape sequences.  Supersedes the
  ANSI codes, and is equivalent to ISO/IEC 6429.

Going beyond those basics, we use these sites for guidance:

* [XTerm](http://invisible-island.net/xterm/ctlseqs/ctlseqs.html): Canonical
  terminal emulator in the X world.
* [VT100.net](http://vt100.net/): Spec sheets for VT100 and similar terminals.

## C0 Control Codes {#C0}

These are the basic characters in the 0x00 - 0x1F range.

While DEL (0x7F) isn't actually part of C0, we list it here for convenience.

| Seq | Dec | Hex | Name   | C   | Description                                  | Action |
|:---:|:---:|:---:|:------:|:---:|----------------------------------------------|--------|
| ^@  |  00 |  00 | NUL    | \0  | Null                                         | Ignored |
| ^A  |  01 |  01 | SOH    |     | Start of Heading                             | *Passed thru* |
| ^B  |  02 |  02 | STX    |     | Start of Text                                | *Passed thru* |
| ^C  |  03 |  03 | ETX    |     | End of Text                                  | *Passed thru* |
| ^D  |  04 |  04 | EOT    |     | End of Transmission                          | *Passed thru* |
| ^E  |  05 |  05 | ENQ    |     | Enquiry                                      | Ignored |
| ^F  |  06 |  06 | ACK    |     | Acknowledge                                  | *Passed thru* |
| ^G  |  07 |  07 | BEL    | \a  | Bell                                         | Supported |
| ^H  |  08 |  08 | BS     | \b  | Backspace                                    | Supported |
| ^I  |  09 |  09 | HT     | \t  | Character Tabulation (Horizontal Tabulation) | Supported |
| ^J  |  10 |  0A | LF     | \n  | Line Feed                                    | Supported |
| ^K  |  11 |  0B | VT     | \v  | Line Tabulation (Vertical Tabulation)        | Converted to LF (\n) |
| ^L  |  12 |  0C | FF     | \f  | Form Feed                                    | Converted to LF (\n) |
| ^M  |  13 |  0D | CR     | \r  | Carriage Return                              | Supported |
| ^N  |  14 |  0E | SO/LS1 |     | Shift Out / Locking Shift One                | Point [GL] to [G1] |
| ^O  |  15 |  0F | SI/LS0 |     | Shift In / Locking Shift Zero                | Point [GL] to [G0] |
| ^P  |  16 |  10 | DLE    |     | Data Link Escape                             | *Passed thru* |
| ^Q  |  17 |  11 | DC1    |     | Device Control One (XON)                     | Ignored (TBD) |
| ^R  |  18 |  12 | DC2    |     | Device Control Two                           | *Passed thru* |
| ^S  |  19 |  13 | DC3    |     | Device Control Three (XOFF)                  | Ignored (TBD) |
| ^T  |  20 |  14 | DC4    |     | Device Control Four                          | *Passed thru* |
| ^U  |  21 |  15 | NAK    |     | Negative Acknowledge                         | *Passed thru* |
| ^V  |  22 |  16 | SYN    |     | Synchronous Idle                             | *Passed thru* |
| ^W  |  23 |  17 | ETB    |     | End of Transmission Block                    | *Passed thru* |
| ^X  |  24 |  18 | CAN    |     | Cancel                                       | Supported **(1)** |
| ^Y  |  25 |  19 | EM     |     | End of medium                                | *Passed thru* |
| ^Z  |  26 |  1A | SUB    |     | Substitute                                   | Converted to CAN |
| ^[  |  27 |  1B |[ESC]   | \e  | Escape                                       | Supported **(2)** |
| ^\  |  28 |  1C | FS/IS1 |     | File Separator                               | *Passed thru* |
| ^]  |  29 |  1D | GS/IS2 |     | Group Separator                              | *Passed thru* |
| ^^  |  30 |  1E | RS/IS3 |     | Record Separator                             | *Passed thru* |
| ^_  |  31 |  1F | US/IS4 |     | Unit Separator                               | *Passed thru* |
| ^?  | 127 |  7F | DEL    |     | Delete                                       | Supported |

1. Used to cancel escape sequences, and to change [GL] back to [G0].
2. [ESC] is a multiplexed command; see section below for more details.

## C1 Control Codes {#C1}

These are some extended characters in the 0x80 - 0x9F range.

Since these don't play well with UTF-8 encoding, they're typically accessed via
an escape sequence.  e.g. ESC+@ (0x27 0x40) instead of 0x80.

| ESC | Dec | Hex | Name | Description                                 | Action |
|:---:|:---:|:---:|:----:|---------------------------------------------|--------|
|  @  | 128 |  80 | PAD  | Padding Character                           | *Ignored (TBD)* |
|  A  | 129 |  81 | HOP  | High Octet Preset                           | *Ignored (TBD)* |
|  B  | 130 |  82 | BPH  | Break Permitted Here                        | *Ignored (TBD)* |
|  C  | 131 |  83 | NBH  | No Break Here                               | *Ignored (TBD)* |
|  D  | 132 |  84 | IND  | Index                                       | Like newline, but keep column position |
|  E  | 133 |  85 | NEL  | Next Line                                   | Like newline, but doesn't add a line |
|  F  | 134 |  86 | SSA  | Start of Selected Area                      | Won't support |
|  G  | 135 |  87 | ESA  | End of Selected Area                        | *Ignored (TBD)* |
|  H  | 136 |  88 | HTS  | Character Tabulation Set                    | Sets horizontal tab stop at the column |
|  I  | 137 |  89 | HTJ  | Character Tabulation With Justification     | *Ignored (TBD)* |
|  J  | 138 |  8A | VTS  | Line Tabulation Set                         | *Ignored (TBD)* |
|  K  | 139 |  8B | PLD  | Partial Line Forward                        | *Ignored (TBD)* |
|  L  | 140 |  8C | PLU  | Partial Line Backward                       | *Ignored (TBD)* |
|  M  | 141 |  8D | RI   | Reverse Line Feed                           | Move up one line keeping column position |
|  N  | 142 |  8E | SS2  | Single-Shift 2                              | Ignored |
|  O  | 143 |  8F | SS3  | Single-Shift 3                              | Ignored |
|  P  | 144 |  90 |[DCS] | Device Control String                       | *Ignored (TBD)* **(1)** |
|  Q  | 145 |  91 | PU1  | Private Use 1                               | *Ignored (TBD)* |
|  R  | 146 |  92 | PU2  | Private Use 2                               | *Ignored (TBD)* |
|  S  | 147 |  93 | STS  | Set Transmit State                          | *Ignored (TBD)* |
|  T  | 148 |  94 | CCH  | Cancel character                            | *Ignored (TBD)* |
|  U  | 149 |  95 | MW   | Message Waiting                             | *Ignored (TBD)* |
|  V  | 150 |  96 | SPA  | Start of Protected Area                     | Won't support |
|  W  | 151 |  97 | EPA  | End of Protected Area                       | Won't support |
|  X  | 152 |  98 | SOS  | Start of String                             | Won't support |
|  Y  | 153 |  99 | SGCI | Single Graphic Character Introducer         | *Ignored (TBD)* |
|  Z  | 154 |  9A | SCI  | Single Character Introducer                 | Sends [?1;2c |
|  [  | 155 |  9B |[CSI] | Control Sequence Introducer                 | Supported **(2)** |
|  \  | 156 |  9C | ST   | String Terminator                           | Supported |
|  ]  | 157 |  9D |[OSC] | Operating System Command                    | Supported **(3)** |
|  ^  | 158 |  9E | PM   | Privacy Message                             | Won't support |
|  _  | 159 |  9F | APC  | Application Program Command                 | Won't support |

1. [DCS] is a multiplexed command; see section below for more details.
2. [OSC] is a multiplexed command; see section below for more details.
3. [CSI] is a multiplexed command; see section below for more details.

{#G0}
{#G1}
{#G2}
{#G3}
{#GL}
{#GR}
## G0/G1/G2/G3 Graphic Codesets for GL/GR (SCS) {#SCS}

With the rise of UTF-8 encoding, graphic codesets have fallen out of favor.
Although we still support them :).

Basically, instead of seeing things like "a" or "#", you'll see "&#x2592;" or
"&#xa3;".  These were used to get basic graphics (like border lines), or to
support other 7-bit character sets (like German characters ß and ü).

The terminal has 4 graphic codeset slots (named G0, G1, G2, and G3), and 2
pointers (GL and GR) to those slots.  The active display then uses those
pointers to determine what is shown.  Both the slots and pointers can be
updated at any time.

We don't currently differentiate between 94-character sets and 96-character
sets.

As for the character sets that you can actually load, we support some hard
character sets, but not all of them.  We do not support soft character sets.

Here's the list of national replacement character sets (NRCS) we support:

|  ID | Description |
|:---:|-------------|
|  0  | [Graphics](http://vt100.net/docs/vt220-rm/table2-4.html) |
|  4  | [Dutch](http://vt100.net/docs/vt220-rm/table2-6.html) |
|  5  | [Finnish](http://vt100.net/docs/vt220-rm/table2-7.html) |
|  6  | [Norwegian/Danish](http://vt100.net/docs/vt220-rm/table2-12.html) |
|  7  | [Swedish](http://vt100.net/docs/vt220-rm/table2-14.html) |
|  =  | [Swiss](http://vt100.net/docs/vt220-rm/table2-15.html) |
|  A  | [British](http://vt100.net/docs/vt220-rm/table2-5.html) |
|  B  | [United States (ASCII)](http://vt100.net/docs/vt220-rm/table2-1.html) |
|  C  | Finnish (same as "5" above) |
|  E  | Norwegian/Danish (same as "6" above) |
|  H  | Swedish (same as "7" above) |
|  K  | [German](http://vt100.net/docs/vt220-rm/table2-10.html) |
|  Q  | [French Canadian](http://vt100.net/docs/vt220-rm/table2-9.html) |
|  R  | [French](http://vt100.net/docs/vt220-rm/table2-8.html) |
|  Y  | [Italian](http://vt100.net/docs/vt220-rm/table2-11.html) |
|  Z  | [Spanish](http://vt100.net/docs/vt220-rm/table2-13.html) |

## Escape Sequences {#ESC}

These are other escape sequences we support.  This is similar to the C1 Control
Codes space, but there is only a two byte sequence.  e.g. ESC+# (0x27 0x23).

Some of these may have subcommands, so it might end up being a three byte
sequence where the 3rd byte is further interpreted.  We refer to that as `arg1`
in the Action column below.

| ESC | Name     | Description                                 | Action |
|:---:|:--------:|---------------------------------------------|--------|
|  ␠  | SP       |                                             | Ignored (TBD) |
|  "  |          |                                             | *Ignored (TBD)* |
|  #  |[DEC]     |                                             | Semi-supported |
|  $  |          |                                             | *Ignored (TBD)* |
|  %  |          | Character set control                       | Ignored (TBD) |
|  &  |          |                                             | *Ignored (TBD)* |
|  `  |          |                                             | *Ignored (TBD)* |
|  (  |[SCS]     | Set G0 character set (VT100)                | Set [G0] to NRCS `arg1` |
|  )  |[SCS]     | Set G1 character set (VT220)                | Set [G1] to NRCS `arg1` |
|  *  |[SCS]     | Set G2 character set (VT220)                | Set [G2] to NRCS `arg1` |
|  +  |[SCS]     | Set G3 character set (VT220)                | Set [G3] to NRCS `arg1` |
|  -  |[SCS]     | Set G1 character set (VT300)                | Set [G1] to NRCS `arg1` |
|  .  |[SCS]     | Set G2 character set (VT300)                | Set [G2] to NRCS `arg1` |
|  /  |[SCS]     | Set G3 character set (VT300)                | Set [G3] to NRCS `arg1` |
|  0  |          |                                             | *Ignored (TBD)* |
|  1  |          |                                             | *Ignored (TBD)* |
|  2  |          |                                             | *Ignored (TBD)* |
|  3  |          |                                             | *Ignored (TBD)* |
|  4  |          |                                             | *Ignored (TBD)* |
|  5  |          |                                             | *Ignored (TBD)* |
|  6  | DECBI    | Back Index                                  | *Ignored (TBD)* |
|  7  | DECSC    | Save Cursor                                 | Supported |
|  8  | DECRC    | Restore Cursor                              | Supported |
|  9  | DECFI    | Forward Index                               | *Ignored (TBD)* |
|  :  |          |                                             | *Ignored (TBD)* |
|  ;  |          |                                             | *Ignored (TBD)* |
|  <  |          |                                             | *Ignored (TBD)* |
|  =  | DECKPAM  | Keypad Application Mode                     | Supported |
|  >  | DECKPNM  | Keypad Numeric Mode                         | Supported |
|  ?  |          |                                             | *Ignored (TBD)* |
|  `  |          |                                             | *Ignored (TBD)* |
|  a  |          |                                             | *Ignored (TBD)* |
|  b  |          |                                             | *Ignored (TBD)* |
|  c  | RIS      | Reset to Initial State                      | Resets terminal state |
|  d  |          |                                             | *Ignored (TBD)* |
|  e  |          |                                             | *Ignored (TBD)* |
|  f  |          |                                             | *Ignored (TBD)* |
|  g  |          |                                             | *Ignored (TBD)* |
|  h  |          |                                             | *Ignored (TBD)* |
|  i  |          |                                             | *Ignored (TBD)* |
|  j  |          |                                             | *Ignored (TBD)* |
|  k  |          |                                             | *Ignored (TBD)* |
|  l  |          | Memory lock/unlock                          | Won't support |
|  m  |          | Memory lock/unlock                          | Won't support |
|  n  | LS2      | Locking Shift Two                           | Point [GL] to [G2] |
|  o  | LS3      | Locking Shift Three                         | Point [GL] to [G3] |
|  p  |          |                                             | *Ignored (TBD)* |
|  q  |          |                                             | *Ignored (TBD)* |
|  r  |          |                                             | *Ignored (TBD)* |
|  s  |          |                                             | *Ignored (TBD)* |
|  t  |          |                                             | *Ignored (TBD)* |
|  u  |          |                                             | *Ignored (TBD)* |
|  v  |          |                                             | *Ignored (TBD)* |
|  w  |          |                                             | *Ignored (TBD)* |
|  x  |          |                                             | *Ignored (TBD)* |
|  y  |          |                                             | *Ignored (TBD)* |
|  z  |          |                                             | *Ignored (TBD)* |
|  {  |          |                                             | *Ignored (TBD)* |
|&#124;|LS3R     | Locking Shift Three Right                   | Point [GR] to [G3] |
|  }  | LS2R     | Locking Shift Two Right                     | Point [GR] to [G2] |
|  ~  | LS1R     | Locking Shift One Right                     | Point [GR] to [G1] |

### ESC+&#35; (DEC) {#DEC}

A few random escape sequences.  They are initiated with ESC+]+#.

| DSC | Name   | Description                                    | Action  |
|:---:|:------:|------------------------------------------------|---------|
|   3 | DECDHL | Double-Width, Double-Height Line (Top Half)    | Ignored |
|   4 | DECDHL | Double-Width, Double-Height Line (Bottom Half) | Ignored |
|   5 | DECSWL | Single-Width, Single-Height Line               | Ignored |
|   6 | DECDWL | Double-Width, Single-Height Line               | Ignored |
|   8 | DECALN | Screen Alignment Pattern                       | Fill terminal with E's |

## Device Control String (DCS) {#DCS}

Device Control String is not currently supported which means none of its
subcommands work either (like ReGIS or Sixel).

## Operating System Command (OSC) {#OSC}

This is a grab bag of various escape sequences.  They are initiated with
ESC+].  Arguments to the sequences are typically delimited by `;`, and
terminated with BEL.  e.g. ESC+] 0 ; title BEL (0x1b 0x5d 0x30 0x3b ... 0x07).

For example:

| OSC | Description              | Status             | Format |
|:---:|--------------------------|--------------------|--------|
|   0 | Set window title         | Only window title  | ESC ] 0 ; <title> \a |
|   2 | Set window title         | Converted to 0     | |
|   4 | Set/read color palette   | Supported          | ESC ] 4 ; index1;rgb1;...;indexN;rgbN \a |
|  50 | Set the cursor shape     | Supported          | ESC ] 50 ; CursorShape=[0&#124;1&#124;2] \a |
|  52 | Clipboard operations     | Only "c" supported | ESC ] 52 ; c ; <base64 data> \a |

## Control Sequence Introducer (CSI) {#CSI}

These are various color and cursor related escape sequences.  Also referred to
as ANSI escape sequences.  They are initiated with ESC+[.  Arguments to the
sequences are typically delimited by `;` and precede the command.  e.g. ESC+[
arg1 ; arg2 ; argN m.

| CSI | Name     | Description                                 | Action |
|:---:|:--------:|---------------------------------------------|--------|
|   @ | ICH      | Insert blank characters                     | Add space |
|   A | CUU      | Cursor Up                                   | Move cursor up `arg1` rows |
|   B | CUD      | Cursor Down                                 | Move cursor down `arg1` rows |
|   C | CUF      | Cursor Forward                              | Move cursor forward `arg1` columns |
|   D | CUB      | Cursor Backward                             | Move cursor back `arg1` columns |
|   E | CNL      | Cursor Next Line                            | Move cursor down `arg1` rows and to first column |
|   F | CPL      | Cursor Preceding Line                       | Move cursor up `arg1` rows and to first column |
|   G | CHA      | Cursor Character Absolute                   | Supported |
|   H | CUP      | Cursor Position                             | Supported |
|   I | CHT      | Cursor Forward Tabulation                   | Supported |
|   J | ED       | Erase in Display                            | Supported |
|  ?J | DECSED   | Selective Erase in Display                  | Supported |
|   K | EL       | Erase in Line                               | Supported |
|  ?K | DECSEL   | Selective Erase in Line                     | Supported |
|   L | IL       | Insert Lines                                | Supported |
|   M | DL       | Delete Lines                                | Supported |
|   P | DCH      | Delete Characters                           | Supported |
|   S | SU       | Scroll Up                                   | Supported |
|   T | SD       | Scroll Down                                 | Supported |
|  >T |          |                                             | Won't support |
|   X | ECH      | Erase Characters                            | Supported |
|   Z | CBT      | Cursor Backward Tabulation                  | Supported |
|   ` | HPA      | Character Position Absolute                 | Supported |
|   b |          |                                             | *Ignored (TBD)* |
|   c | DA1      | Send Primary Device Attributes              | Supported |
|  >c | DA2      | Send Secondary Device Attributes            | Supported |
|   d | VPA      | Line Position Absolute                      | Supported |
|   f | HVP      | Horizontal and Vertical Position            | Converted to CUP |
|   g | TBC      | Tab Clear                                   | Supported |
|   h | SM       | Set Mode                                    | Supported |
|  ?h | DECSET   | DEC Set Mode                                | Supported |
|   i | MC       | Media Copy                                  | Won't support |
|  ?i | DECMC    | DEC Media Copy                              | Won't support |
|   l | RM       | Reset Mode                                  | Supported |
|  ?l | DECRST   | DEC Mode Reset                              | Supported |
|   m |[SGR]     | Select Graphic Rendition                    | Supported **(1)** |
|  >m |          | xterm specific keyboard modes               | Won't support |
|   n | DSR      | Device Status Reports                       | Supported |
|  ?n | DECDSR   | DEC Device Status Reports                   | Supported |
|  >n |          | xterm specific modifiers                    | Won't support |
|  >p |          | xterm specific cursor display control       | *Ignored (TBD)* |
|  !p | DECSTR   | Soft Terminal Reset                         | Supported |
|  $p | DECRQM   | Request Mode - Host To Terminal             | *Ignored (TBD)* |
| ?$p | DECRQM   | Request Mode - Host To Terminal             | *Ignored (TBD)* |
|  "p | DECSCL   | Select Conformance Level                    | *Ignored (TBD)* |
|   q | DECLL    | Load LEDs                                   | *Ignored (TBD)* |
|  ␠q | DECSCUSR | Set Cursor Style                            | Supported |
|  "q | DECSCA   | Select Character Protection Attribute       | Won't support |
|   r | DECSTBM  | Set Top and Bottom Margins                  | Supported |
|  ?r |          |                                             | Won't support |
|  $r |          |                                             | Won't support |
|   s |          | Save cursor (ANSI.SYS)                      | Supported |
|  ?s |          |                                             | Won't support |
|   t |          |                                             | Won't support |
|  $t | DECRARA  | Reverse Attributes in Rectangular Area      | Won't support |
|  >t |          |                                             | Won't support |
|  ␠t | DECSWBV  | Set Warning Bell Volume                     | Won't support |
|   u |          | Restore cursor (ANSI.SYS)                   | Supported |
|  ␠u | DECSMBV  | Set Margin Bell Volume                      | Won't support |
|  $v | DECCRA   | Copy Rectangular Area                       | Won't support |
|  'w | DECEFR   |                                             | Won't support |
|   x | DECREQTPARM |                                          | *Ignored (TBD)* |
|  *x | DECSACE  | Select Attribute Change Extent              | Won't support |
|  $x | DECFRA   | Fill Rectangular Area                       | Won't support |
|   z |          |                                             | *Ignored (TBD)* |
|  'z |          |                                             | *Ignored (TBD)* |
|  $z | DECERA   | Erase Rectangular Area                      | Won't support |
|  '{ |          |                                             | *Ignored (TBD)* |
|  '&#124; |     |                                             | *Ignored (TBD)* |
|  '} | DECIC    | Insert Column                               | Won't support |
|  '~ | DECDC    | Delete Column                               | Won't support |

### Select Graphic Rendition (SGR) {#SGR}

These are various color and cursor related escape sequences.  Also referred to
as ANSI escape sequences.  They are initiated with ESC+[ and finish with the m
command.  Accepts an arbitrary number of args delimited by ; and in any order.

| SGR | Character Attribute   |
|:---:|-----------------------|
|     | **Enable Attributes** |
|   0 | Normal (default)      |
|   1 | Bold                  |
|   2 | Faint                 |
|   3 | Italic                |
|   4 | Underlined            |
|   5 | Blink                 |
|   7 | Inverse               |
|   8 | Invisible             |
|   9 | Crossed out           |
|     | **Disable Attributes**  |
|  22 | Normal (decorations)    |
|  23 | Not italic              |
|  24 | Not underlined          |
|  25 | Steady (not blink)      |
|  27 | Positive (not inverse)  |
|  28 | Visible (not invisible) |
|  29 | Not crossed out         |
|     | **Foreground Color**                       |
|  30 | Set foreground color to Black              |
|  31 | Set foreground color to Red                |
|  32 | Set foreground color to Green              |
|  33 | Set foreground color to Yellow             |
|  34 | Set foreground color to Blue               |
|  35 | Set foreground color to Magenta            |
|  36 | Set foreground color to Cyan               |
|  37 | Set foreground color to White              |
|  39 | Set foreground color to default (original) |
|     | **Background Color**                       |
|  40 | Set background color to Black              |
|  41 | Set background color to Red                |
|  42 | Set background color to Green              |
|  43 | Set background color to Yellow             |
|  44 | Set background color to Blue               |
|  45 | Set background color to Magenta            |
|  46 | Set background color to Cyan               |
|  47 | Set background color to White              |
|  49 | Set background color to default (original) |
|     | **Bright Foreground Color (16-bit)**       |
|  90 | Set foreground color to bright Black       |
|  91 | Set foreground color to bright Red         |
|  92 | Set foreground color to bright Green       |
|  93 | Set foreground color to bright Yellow      |
|  94 | Set foreground color to bright Blue        |
|  95 | Set foreground color to bright Magenta     |
|  96 | Set foreground color to bright Cyan        |
|  97 | Set foreground color to bright White       |
|     | **Bright Background Color (16-bit)**       |
| 100 | Set background color to bright Black       |
| 101 | Set background color to bright Red         |
| 102 | Set background color to bright Green       |
| 103 | Set background color to bright Yellow      |
| 104 | Set background color to bright Blue        |
| 105 | Set background color to bright Magenta     |
| 106 | Set background color to bright Cyan        |
| 107 | Set background color to bright White       |

For 88- or 256-color support, the following apply:

* `38 ; 5 ; P` -- Set foreground color to P.
* `48 ; 5 ; P` -- Set background color to P.

For true color (24-bit) support, the following apply.

* `38 ; 2 ; R ; G ; B` -- Set foreground color to rgb(R, G, B)
* `48 ; 2 ; R ; G ; B` -- Set background color to rgb(R, G, B)

Note that most terminals consider "bold" to be "bold and bright".  In some
documents the bold state is even referred to as bright.  We interpret bold
as bold-bright here too, but only when the "bold" setting comes before the
color selection.

## References

* [ECMA-35]: Character Code Structure and Extension Techniques
* [ECMA-43]: 8-bit Coded Character Set Structure and Rules
* [ECMA-48]: Control Functions for Coded Character Sets
* [VT100.net](http://vt100.net/): Everything related to classic VTstandards.
* [XTerm](http://invisible-island.net/xterm/ctlseqs/ctlseqs.html): The defacto
  standard in the open source world.
* [CTRL/C0/C1](https://en.wikipedia.org/wiki/C0_and_C1_control_codes): Basic
  control sequences.
* [ANSI escape codes](https://en.wikipedia.org/wiki/ANSI_escape_code): Basic
  color related sequences (among others).


[C0]: #C0
[C1]: #C1
[G0]: #G0
[G1]: #G1
[G2]: #G2
[G3]: #G3
[GL]: #GL
[GR]: #GR
[CSI]: #CSI
[DCS]: #DCS
[DEC]: #DEC
[ESC]: #ESC
[OSC]: #OSC
[SCS]: #SCS
[SGR]: #SGR

[ECMA-35]: http://www.ecma-international.org/publications/standards/Ecma-035.htm
[ECMA-43]: http://www.ecma-international.org/publications/standards/Ecma-043.htm
[ECMA-48]: http://www.ecma-international.org/publications/standards/Ecma-048.htm

[hterm_vt.js]: ../js/hterm_vt.js
[hterm_vt_character_map.js]: ../js/hterm_vt_character_map.js
