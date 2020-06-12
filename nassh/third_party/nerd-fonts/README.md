# PowerLine Fonts in Terminal

Terminal app includes PowerLine web fonts for the fonts which it supports. The
fonts were created using [Nerd Fonts](https://github.com/ryanoasis/nerd-fonts)
which uses [FontForge](https://fontforge.org/en-US/) python scripting.

PowerLine uses 7 glyphs in the unicode Private Use Area starting at U+E0A0.
Another 30 or so additional symbols have been defined in the same block which
have been included.

The typical way of using PowerLine fonts, is to patch glyphs into an existing
font file (e.g. `NotoSansMono-Regular.ttf`). This seems to also be the common
way they are used for the web. Our approach is different to only generate the
PowerLine glyphs in a `*.woff2` web font, and add the font to the list of fonts
when specifying css `fontFamily`.

```
@font-face {
  font-family: PowerLineForNotoSansMono;
  src: url('../fonts/PowerLineForNotoSansMono.woff2') format('woff2');
  unicode-range: U+E0A0-E0D4;
}

...

body {
  fontFamily: 'Noto Sans Mono', PowerLineForNotoSansMono;
  ...
}
```

While the same PowerLine glyphs are used for each web font, they must be
sized to match the height and width of the corresponding monospaced font they
are being used with.

## Steps to create font
1. Download the font to match - e.g. `NotoSansMono-Regular.ttf` from
   https://github.com/googlefonts/noto-fonts/blob/master/hinted/NotoSansMono.
2. Install FontForge - `sudo apt install fontforge`.
3. Get Nerd Fonts - `git clone https://github.com/ryanoasis/nerd-fonts.git`.
4. Get `woff2_compress` - `git clone https://github.com/google/woff2.git`.
   Follow instructions to build. It may also require
   `https://github.com/google/brotli.git`.
5. Using FontForge, create a new empty font file, e.g. `PowerLineForNotoSansMono.sfd`.
   Values for width and height must be copied from the actual font into this
   file before we use nerd fonts to patch it.  Set font name fields in
   `Element > Font Info > PS Names`.
6. Open the full font to match in FontForge and find the following information.
   The values for NotoSansMono-Regular.ttf are shown below for example.
 * `Element > Font Info > General > Em Size` == 1000.  Copy this across.
 * `Element > Font Info > OS/2 > Metrics > Win [A|De]scent` == 1069, 293.
   Copy these across.  Only the `Win [A|De]scent` are needed in the empty font
   file. The other fields such as Typo [A|De]scent in the full font file should
   have the same values, but if they don't you might need to experiment with
   the different values to get PowerLine glyphs which match the correct height.
 * Open one of the glyphs in the full font file and find its width (e.g. 600). 
   Create a single glyph in the empty file at position 0 by clicking on it to
   select it, then choosing `Metrics > Set Width` and enter the width. This
   glyph is empty, which is fine. The nerd-fonts patching script will use this
   information to patch the empty font file and produce glyphs of the correct
   width and height.
 * The files created in this way for the current set of fonts used by terminal
   are checked into terminal/fonts.
7. Modify the `nerd-fonts/font-patcher` python script to disable any of its
   default glyphs such as `Seti-UI + Custom` and `Devicons`. Look for
   these fields and change `'Enabled': True` to `'Eanbled': False`.
8. Run `fontforge -script path/to/nerd-fonts/font-patcher --powerline --powerlineextra -ext ttf PowerLineForNotoSansMono.sfd`.
9. This will generate a file such as `PowerLineForNotoSansMono Nerd Fonts.ttf`.
   Rename it to `PowerLineForNotoSansMono.ttf`.
10. Compress to woff2 - `../woff2/out/woff2_compress PowerLineForNotoSansMono.ttf`.
11. This final `PowerLineForNotoSansMono.woff2` file is used.
