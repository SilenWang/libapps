[TOC]

# hterm Control Sequences

Like every terminal out there, hterm supports a number of standard (and perhaps
not so standard) control/escape sequences.  This doc outlines hterm's position
on everything -- things that are supported, things that will never be supported,
etc...

For TBD entries, it means they're currently ignored because we haven't found a
good use case for them.

## C0 Control Codes {#C0}

These are the basic characters in the 0x00 - 0x1F range.

While DEL (0x7F) isn't actually part of C0, we list it here for convenience.

| Seq | Dec | Hex | Name | C  |
|:---:|:---:|:---:|:----:|:--:|
| ^@  |  00 |  00 | NUL  | \0 |

| Seq | Dec | Hex | Name | C |
|:---:|:---:|:---:|:----:|---|
| ^@  |  00 |  00 | NUL  | f |

| Seq | Dec | Hex | Name | C |
|:---:|:---:|:---:|:----:|---|
| ^@  |  00 |  00 | NUL  | \0 |

| Seq | Dec | Hex | Name | CCC  |
|:---:|:---:|:---:|:----:|:----:|
| ^@  |  00 |  00 | NUL  | f |

| Seq | Dec | Hex | Name | CC  |
|:---:|:---:|:---:|:----:|:----:|
| ^@  |  00 |  00 | NUL  | f |

| Seq | Dec | Hex | Name | C  |
|:---:|:---:|:---:|:----:|:----:|
| ^@  |  00 |  00 | NUL  | f |

| Seq | Dec | Hex | Name | C  |
|:---:|:---:|:---:|:----:|:---:|
| ^@  |  00 |  00 | NUL  | f |

| Seq | Dec | Hex | Name | C  |
|:---:|:---:|:---:|:----:|:--:|
| ^@  |  00 |  00 | NUL  | f |

| Seq | Dec | Hex | Name | C |
|:---:|:---:|:---:|:----:|:-:|
| ^@  |  00 |  00 | NUL  | \n |


| Seq | Dec | Hex | Name | C  | Description                                 | Status |
|:---:|:---:|:---:|:----:|:--:|---------------------------------------------|--------|
| ^@  |  00 |  00 | NUL  | \0 | Null                                        | Silently ignored |
| ^A  |  01 |  01 | SOH  |    | Start of Heading                            | *Ignored (TBD)* |
| ^B  |  02 |  02 | STX  |    | Start of Text                               | *Ignored (TBD)* |
| ^C  |  03 |  03 | ETX  |    | End of Text                                 | *Ignored (TBD)* |
| ^D  |  04 |  04 | EOT  |    | End of Transmission                         | *Ignored (TBD)* |
| ^E  |  05 |  05 | ENQ  |    | Enquiry                                     | Ignored |
| ^F  |  06 |  06 | ACK  |    | Acknowledge                                 | *Ignored (TBD)* |
| ^G  |  07 |  07 | BEL  | \a | Bell                                        | Supported |
| ^H  |  08 |  08 | BS   | \b | Backspace                                   | Supported |
| ^I  |  09 |  09 | HT   | \t | Character Tabulation, Horizontal Tabulation | Supported |
| ^J  |  10 |  0A | LF   | \n | Line Feed                                   | Supported |
| ^K  |  11 |  0B | VT   | \v | Line Tabulation, Vertical Tabulation        | Converted to LF (\n) |
| ^L  |  12 |  0C | FF   | \f | Form Feed                                   | Converted to LF (\n) |
| ^M  |  13 |  0D | CR   | \r | Carriage Return                             | Supported |
| ^N  |  14 |  0E | SO   |    | Shift Out                                   | Supported (See G1) |
| ^O  |  15 |  0F | SI   |    | Shift In                                    | Supported (See G0) |
| ^P  |  16 |  10 | DLE  |    | Data Link Escape                            | *Ignored (TBD)* |
| ^Q  |  17 |  11 | DC1  |    | Device Control One (XON)                    | TODO |
| ^R  |  18 |  12 | DC2  |    | Device Control Two                          | *Ignored (TBD)* |
| ^S  |  19 |  13 | DC3  |    | Device Control Three (XOFF)                 | TODO |
| ^T  |  20 |  14 | DC4  |    | Device Control Four                         | *Ignored (TBD)* |
| ^U  |  21 |  15 | NAK  |    | Negative Acknowledge                        | *Ignored (TBD)* |
| ^V  |  22 |  16 | SYN  |    | Synchronous Idle                            | *Ignored (TBD)* |
| ^W  |  23 |  17 | ETB  |    | End of Transmission Block                   | *Ignored (TBD)* |
| ^X  |  24 |  18 | CAN  |    | Cancel                                      | Supported |
| ^Y  |  25 |  19 | EM   |    | End of medium                               | *Ignored (TBD)* |
| ^Z  |  26 |  1A | SUB  |    | Substitute                                  | Converted to CAN |
| ^[  |  27 |  1B |[ESC] | \e | Escape                                      | Supported<sup>1</sup> |
| ^\  |  28 |  1C | FS   |    | File Separator                              | *Ignored (TBD)* |
| ^]  |  29 |  1D | GS   |    | Group Separator                             | *Ignored (TBD)* |
| ^^  |  30 |  1E | RS   |    | Record Separator                            | *Ignored (TBD)* |
| ^_  |  31 |  1F | US   |    | Unit Separator                              | *Ignored (TBD)* |
| ^?  | 127 |  7F | DEL  |    | Delete                                      | Supported |

## C1 Control Codes {#C1}

These are some extended characters in the 0x80 - 0x9F range.

Since these don't play well with UTF-8 encoding, they're typically accessed via
an escape sequence.  e.g. ESC+@ (0x27 0x40) instead of 0x80.

| ESC | Dec | Hex | Name | Description                                 | Status |
|:---:|:---:|:---:|:----:|---------------------------------------------|--------|
|  @  | 128 |  80 | PAD  | Padding Character                           | *Ignored (TBD)* |
|  A  | 129 |  81 | HOP  | High Octet Preset                           | *Ignored (TBD)* |
|  B  | 130 |  82 | BPH  | Break Permitted Here                        | *Ignored (TBD)* |
|  C  | 131 |  83 | NBH  | No Break Here                               | *Ignored (TBD)* |
|  D  | 132 |  84 | IND  | Index                                       | Supported |
|  E  | 133 |  85 | NEL  | Next Line                                   | Supported |
|  F  | 134 |  86 | SSA  | Start of Selected Area                      | Won't support |
|  G  | 135 |  87 | ESA  | End of Selected Area                        | *Ignored (TBD)* |
|  H  | 136 |  88 | HTS  | Character Tabulation Set                    | Supported |
|  I  | 137 |  89 | HTJ  | Character Tabulation With Justification     | *Ignored (TBD)* |
|  J  | 138 |  8A | VTS  | Line Tabulation Set                         | *Ignored (TBD)* |
|  K  | 139 |  8B | PLD  | Partial Line Forward                        | *Ignored (TBD)* |
|  L  | 140 |  8C | PLU  | Partial Line Backward                       | *Ignored (TBD)* |
|  M  | 141 |  8D | RI   | Reverse Line Feed                           | Supported |
|  N  | 142 |  8E | SS2  | Single-Shift 2                              | Ignored |
|  O  | 143 |  8F | SS3  | Single-Shift 3                              | Ignored |
|  P  | 144 |  90 | DCS  | Device Control String                       | *Ignored (TBD)* |
|  Q  | 145 |  91 | PU1  | Private Use 1                               | *Ignored (TBD)* |
|  R  | 146 |  92 | PU2  | Private Use 2                               | *Ignored (TBD)* |
|  S  | 147 |  93 | STS  | Set Transmit State                          | *Ignored (TBD)* |
|  T  | 148 |  94 | CCH  | Cancel character                            | *Ignored (TBD)* |
|  U  | 149 |  95 | MW   | Message Waiting                             | *Ignored (TBD)* |
|  V  | 150 |  96 | SPA  | Start of Protected Area                     | Won't support |
|  W  | 151 |  97 | EPA  | End of Protected Area                       | Won't support |
|  X  | 152 |  98 | SOS  | Start of String                             | Won't support |
|  Y  | 153 |  99 | SGCI | Single Graphic Character Introducer         | *Ignored (TBD)* |
|  Z  | 154 |  9A | SCI  | Single Character Introducer                 | Supported |
|  [  | 155 |  9B |[CSI] | Control Sequence Introducer                 | Supported<sup>1</sup> |
|  \  | 156 |  9C | ST   | String Terminator                           | Supported |
|  ]  | 157 |  9D |[OSC] | Operating System Command                    | Supported<sup>2</sup> |
|  ^  | 158 |  9E | PM   | Privacy Message                             | Won't support |
|  _  | 159 |  9F | APC  | Application Program Command                 | Won't support |

1. [OSC](#OSC) is a multiplexed command; see section below for more details.
1. [CSI](#CSI) is a multiplexed command; see section below for more details.

## Escape Sequences {#ESC}

These are other escape sequences we support.  This is similar to the C1 Control
Codes space, but there is only a two byte sequence.  e.g. ESC+# (0x27 0x23).

Since many of these have subcommands, 

| ESC | Name  | Description                                 | Status |
|:---:|:-----:|---------------------------------------------|--------|
|  ␠  | SP    |                                             | Supported |
|  "  |       |                                             | *Ignored (TBD)* |
|  #  | DEC   |                                             | Supported |
|  $  |       |                                             | *Ignored (TBD)* |
|  %  |       |                                             | Supported |
|  &  |       |                                             | *Ignored (TBD)* |
|  `  |       |                                             | *Ignored (TBD)* |
|  (  | SCS   | Set G0 character set (VT100)                | Supported |
|  )  | SCS   | Set G1 character set (VT220)                | Supported |
|  *  | SCS   | Set G2 character set (VT220)                | Supported |
|  +  | SCS   | Set G3 character set (VT220)                | Supported |
|  -  | SCS   | Set G1 character set (VT300)                | Supported |
|  .  | SCS   | Set G2 character set (VT300)                | Supported |
|  /  | SCS   | Set G3 character set (VT300)                | Supported |
|  0  |       |                                             | *Ignored (TBD)* |
|  1  |       |                                             | *Ignored (TBD)* |
|  2  |       |                                             | *Ignored (TBD)* |
|  3  |       |                                             | *Ignored (TBD)* |
|  4  |       |                                             | *Ignored (TBD)* |
|  5  |       |                                             | *Ignored (TBD)* |
|  6  | DECBI |                                             | *Ignored (TBD)* |
|  7  | DECSC |                                             | Supported |
|  8  | DECSC |                                             | Supported |
|  9  | DECFI |                                             | *Ignored (TBD)* |
|  :  |       |                                             | *Ignored (TBD)* |
|  ;  |       |                                             | *Ignored (TBD)* |
|  <  |       |                                             | *Ignored (TBD)* |
|  =  | DECPAM|                                             | Supported |
|  >  | DECPNM|                                             | Supported |
|  ?  |       |                                             | *Ignored (TBD)* |
|  `  |       |                                             | *Ignored (TBD)* |
|  a  |       |                                             | *Ignored (TBD)* |
|  b  |       |                                             | *Ignored (TBD)* |
|  c  | RIS   |                                             | Supported |
|  d  |       |                                             | *Ignored (TBD)* |
|  e  |       |                                             | *Ignored (TBD)* |
|  f  |       |                                             | *Ignored (TBD)* |
|  g  |       |                                             | *Ignored (TBD)* |
|  h  |       |                                             | *Ignored (TBD)* |
|  i  |       |                                             | *Ignored (TBD)* |
|  j  |       |                                             | *Ignored (TBD)* |
|  k  |       |                                             | *Ignored (TBD)* |
|  l  |       | Memory lock/unlock                          | Won't support |
|  m  |       | Memory lock/unlock                          | Won't support |
|  n  | LS2   |                                             | Supported |
|  o  | LS3   |                                             | Supported |
|  p  |       |                                             | *Ignored (TBD)* |
|  q  |       |                                             | *Ignored (TBD)* |
|  r  |       |                                             | *Ignored (TBD)* |
|  s  |       |                                             | *Ignored (TBD)* |
|  t  |       |                                             | *Ignored (TBD)* |
|  u  |       |                                             | *Ignored (TBD)* |
|  v  |       |                                             | *Ignored (TBD)* |
|  w  |       |                                             | *Ignored (TBD)* |
|  x  |       |                                             | *Ignored (TBD)* |
|  y  |       |                                             | *Ignored (TBD)* |
|  z  |       |                                             | *Ignored (TBD)* |
|  {  |       |                                             | *Ignored (TBD)* |
|&#124;|LS3R  |                                             | Supported |
|  }  | LS2R  |                                             | Supported |
|  ~  | LS1R  |                                             | Supported |

### ESC+&#35; (DEC) {#DEC}

## Operating System Command (OSC) {#OSC}

This is a grab bag of various escape sequences.  They are initiated with
ESC+].



## Control Sequence Introducer (CSI) {#CSI}

These are various color and cursor related escape sequences.  Also referred to
as ANSI escape sequences.  They are initiated with ESC+[.

## References

* [VT100](http://vt100.net/): Everything related to classic VTstandards.
* [XTerm](http://invisible-island.net/xterm/ctlseqs/ctlseqs.html): The defacto
  standard in the open source world.
* [CTRL/C0/C1](https://en.wikipedia.org/wiki/C0_and_C1_control_codes): Basic
  control sequences.
* [ANSI escape codes](https://en.wikipedia.org/wiki/ANSI_escape_code): Basic
  color related sequences (among others).

[ESC]: #ESC
