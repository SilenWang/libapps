These files were mostly acquired from the xterm author's site:
	ftp://invisible-island.net/temp/SIXEL.tgz

But a bunch also came from:
	http://rullf2.xs4all.nl/sg/sg.html

Some random notes:

* To compare to xterm, simply run `xterm -ti vt340` and then `cat foo.six`.
* The files all had random whitespace (tabs, newlines, carriage returns, and
  spaces).  This requires the parser to strip them out immediately.
* biplane.six had a lot of `\e\x1d8k @\x1f\eP;1;;q?$-----` sequences in it
  that didn't seem to do anything useful.  Otherwise it's the same as the
  biplane5.six file.  So ignored this test set.  xterm renders it weird too.
* boticelli.six has invalid `>` (0x3e) bytes which have been converted to `~`
  (0x7e).  Seems like projects that blindly subtract 0x3f would process this
  the same anyways (since -1 sets all the bits).  It also had a CSI CUP at the
  end which was pointless to sixel but annoyed me for local testing.
* oriole.six had some plain text at the start which was deleted.
