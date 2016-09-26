[TOC]

# Global





* * *

## Class: Options
Constructor for the hterm.Options class, optionally acting as a copy
constructor.

The defaults are as defined in http://www.vt100.net/docs/vt510-rm/DECSTR
except that we enable autowrap (wraparound) by defaut since that seems to
be what xterm does.



* * *







**Overview:** This file implements the hterm.Options class,
which stores current operating conditions for the terminal.  This object is
used instead of a series of parameters to allow saving/restoring of cursor
conditions easily, and to provide an easy place for common configuration
options.

Original code by Cory Maccarrone.


