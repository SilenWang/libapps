// Copyright 2017 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview Sixel parser.
 * https://en.wikipedia.org/wiki/Sixel
 */

/**
 * Create a new sixel image.
 */
export class Jsixel {
  /**
   * width: The default image width.
   * height: The default image height.
   * colorDefineAlsoSets: Whether a color sequence that defines a new color
   *     entry also selects it as the current color.
   * colorMap: Default color map.  Keys are the names "unset" or "background" or
   *     palette indices (color numbers), and the values are RGB/RGBA arrays.
   * skipColorIsBackground: Whether the skip color should be set to the
   *     background color or the current color.
   * setupIgnoreBackground: Whether to process the color settings in the DCS
   *     setup sequence (see the P2 field).
   *
   * @param {{
   *   width: (number|undefined),
   *   height: (number|undefined),
   *   colorDefineAlsoSets: (boolean|undefined),
   *   colorMap: (!Object<string, !Array<number>>|undefined),
   *   skipColorIsBackground: (boolean|undefined),
   *   setupIgnoreBackground: (boolean|undefined),
   * }=} options The options.
   */
  constructor({
    width = 0,
    height = 0,
    colorDefineAlsoSets = true,
    colorMap = {},
    skipColorIsBackground = false,
    setupIgnoreBackground = true,
  } = {}) {
    /**
     * The current sixel image data.  Each [x][y] is a sixel which is 6 pixels.
     *
     * @type {!Array<!Array<!Array<string>>>}
     */
    this.data = [];
    this.x_ = 0;
    this.y_ = 0;
    this.width = width;
    this.height = height;

    /**
     * The image ratio.  Currently not implemented.
     *
     * @type {number}
     */
    this.ratio_ = 1;

    /**
     * This is the default VT340 color map.
     *
     * @type {!Object<string, !Array<number>>}
     */
    this.colorMap_ = {
      'unset': [0, 255, 0, 255],
      'background': [0, 0, 0, 0],
      '0': [0, 0, 0, 255],
      '1': [51, 51, 204, 255],
      '2': [204, 33, 33, 255],
      '3': [51, 204, 51, 255],
      '4': [204, 51, 204, 255],
      '5': [51, 204, 204, 255],
      '6': [204, 204, 51, 255],
      '7': [135, 135, 135, 255],
      '8': [66, 66, 66, 255],
      '9': [84, 84, 153, 255],
      '10': [153, 66, 66, 255],
      '11': [84, 153, 84, 255],
      '12': [153, 84, 153, 255],
      '13': [84, 153, 153, 255],
      '14': [153, 153, 84, 255],
      '15': [204, 204, 204, 255],
    };
    // Copy over the color entries and fill in missing alpha channels.
    for (const [c, colors] of Object.entries(colorMap)) {
      const color = colors.slice(0);
      if (color.length === 3) {
        color[3] = 255;
      }
      this.colorMap_[c] = color;
    }

    this.color_ = 'unset';
    /** @type {boolean} */
    this.setupIgnoreBackground_ = setupIgnoreBackground;
    /** @type {boolean} */
    this.skipColorIsBackground_ = skipColorIsBackground;
    /** @type {boolean} */
    this.colorDefineAlsoSets_ = colorDefineAlsoSets;

    this.buffer_ = '';
    this.pos_ = 0;
    this.parse_ = this.parseHeader_;
  }

  /**
   * Parse more data.
   *
   * @param {string} data The new sixel data to process.
   * @return {boolean|undefined} True if we're at the end, or undefined if
   *     waiting for more data.
   */
  parse(data) {
    // Eat common whitespace characters.
    this.buffer_ += data.replace(/[ \n\r\t]/g, '');
    return this.parse_();
  }

  /**
   * Parse an integer out of the stream.
   *
   * @param {number} pos The position in the stream to parse.
   * @return {!Object|undefined} The details of the integer, or undefined if the
   *     buffer is (possibly) incomplete.
   */
  parseInt_(pos) {
    const startPos = pos;
    let ch = this.buffer_[pos++];

    while (ch >= '0' && ch <= '9') {
      ch = this.buffer_[pos++];
    }

    if (ch === undefined) {
      return undefined;
    }

    const data = this.buffer_.slice(startPos, pos - 1);
    return {
      ch: ch,
      pos: pos,
      int: data.length ? parseInt(data, 10) : 0,
    };
  }

  /**
   * Start parsing a sixel stream.
   *
   * This handles some basic terminal escape sequences for laziness, and the
   * standard DCS header.  Any other content kicks into the next code path.
   *
   * @return {boolean|undefined} True if we're at the end, or undefined if
   *     waiting for more data.
   */
  parseHeader_() {
    const switchToRaster = (pos = this.pos_) => {
      this.pos_ = pos;
      this.parse_ = this.parseRaster_;
      return this.parse_();
    };

    while (this.pos_ < this.buffer_.length) {
      let pos = this.pos_;
      let ch = this.buffer_[pos++];
      if (ch === '\x1b') {
        ch = this.buffer_[pos++];
        if (ch === undefined) {
          return undefined;
        } else if (ch === '[') {
          // Terminal CSI sequences.  Eat [byte][digits][byte].
          ch = this.buffer_[pos++];
          if (ch >= '\x20' && ch <= '\x3f' &&
              (ch < '0' || ch > '9')) {
            ch = this.buffer_[pos++];
          }
          while (ch >= '0' && ch <= '9') {
            ch = this.buffer_[pos++];
          }
          if (ch >= '\x20' && ch <= '\x3f') {
            ch = this.buffer_[pos++];
          }
          if (ch !== undefined) {
            this.pos_ = pos;
            continue;
          } else {
            return undefined;
          }
        } else if (ch === 'P') {
          // Sixel starting header.
          ch = this.buffer_[pos];
          if (ch === 'q') {
            return switchToRaster(pos + 1);
          }

          const p1 = this.parseInt_(pos);
          if (p1 === undefined) {
            return undefined;
          }
          ch = p1.ch;
          pos = p1.pos;
          if (ch === 'q') {
            return switchToRaster(pos);
          } else if (ch != ';') {
            return this.endStream_();
          }
          this.ratio_ = p1.int;

          const p2 = this.parseInt_(pos);
          if (p2 === undefined) {
            return undefined;
          }
          ch = p2.ch;
          pos = p2.pos;
          if (ch === 'q') {
            return switchToRaster(pos);
          } else if (ch != ';') {
            return this.endStream_();
          }
          switch (p2.int) {
            default:
              console.log(`unknown p2 value: ${p2.int}`);
            case 0:
            case 2:
              if (!this.setupIgnoreBackground_) {
                this.skipColorIsBackground_ = true;
              }
              break;
            case 1:
              if (!this.setupIgnoreBackground_) {
                this.skipColorIsBackground_ = false;
              }
              break;
          }

          const p3 = this.parseInt_(pos);
          if (p3 === undefined) {
            return undefined;
          }
          ch = p3.ch;
          pos = p3.pos;
          if (ch === 'q') {
            return switchToRaster(pos);
          } else if (ch != ';') {
            return this.endStream_();
          }

          ch = this.buffer_[pos++];
          if (ch === undefined) {
            return undefined;
          } else if (ch === 'q') {
            return switchToRaster(pos);
          } else {
            return this.endStream_();
          }
        } else {
          this.pos_ = pos;
        }
      } else if (ch === '"') {
        // Sixel raster control sequence.
        this.parse_ = this.parseRaster_;
        return this.parse_();
      } else {
        // Jump right into main stream.
        this.parse_ = this.parseStream_;
        return this.parse_();
      }
    }

    return undefined;
  }

  /**
   * Parse the raster control sequence.
   *
   * @return {boolean|undefined} True if we're at the end, or undefined if
   *     waiting for more data.
   */
  parseRaster_() {
    const switchToMain = (pos = this.pos_) => {
      this.pos_ = pos;
      this.parse_ = this.parseStream_;
      return this.parse_();
    };

    let pos = this.pos_;
    let ch = this.buffer_[pos++];
    if (ch === undefined) {
      return undefined;
    } else if (ch != '"') {
      return switchToMain();
    }

    const pan = this.parseInt_(pos);
    if (pan === undefined) {
      return undefined;
    }
    ch = pan.ch;
    pos = pan.pos;
    if (ch != ';') {
      return this.endStream_();
    }

    const pad = this.parseInt_(pos);
    if (pad === undefined) {
      return undefined;
    }
    ch = pad.ch;
    pos = pad.pos;

    this.ratio_ = pan.int / pad.int;

    if (ch != ';') {
      return switchToMain(pos - 1);
    }

    const ph = this.parseInt_(pos);
    if (ph === undefined) {
      return undefined;
    }
    ch = ph.ch;
    pos = ph.pos;
    if (ch != ';') {
      return this.endStream_();
    }

    const pv = this.parseInt_(pos);
    if (pv === undefined) {
      return undefined;
    }
    ch = pv.ch;
    pos = pv.pos;

    this.width = ph.int;
    this.height = pv.int;

    return switchToMain(pos - 1);
  }

  /**
   * Parse the repeat control sequence.
   *
   * @return {boolean|undefined} True if we're at the end, or undefined if
   *     waiting for more data.
   */
  parseRepeat_() {
    let pos = this.pos_;
    let ch = this.buffer_[pos++];
    if (ch != '!') {
      return undefined;
    }

    const pn = this.parseInt_(pos);
    if (pn === undefined) {
      return undefined;
    }
    ch = pn.ch;
    pos = pn.pos;

    if (ch === undefined) {
      return undefined;
    }
    if (ch < '\x3f' || ch > '\x7e') {
      this.pos_ = pos - 1;
      return this.endStream_();
    } else {
      // REPEAT IT.
      this.processRepeat(pn.int, ch.codePointAt(0) - 0x3f);
      this.pos_ = pos;
      return true;
    }
  }

  /* eslint-disable id-blacklist */
  /**
   * Converts a VT HLS color value to CSS RGBA.
   *
   * The VT hue is [blue 0-119, red 120-239, green 240-359] while
   * the CSS hue is [red 0-119, green 120-239, blue 240-359].
   *
   * Conversion formula comes from xterm.
   *
   * @param {number} h The VT hue (in degrees).
   * @param {number} l The lightness (in percentage).
   * @param {number} s The saturation (in percentage).
   * @return {!Array<number>} The RGBA representation.
   */
  hlsToRgba(h, l, s) {
    if (s === 0) {
      return [l, l, l, 255];
    }

    const hs = ((h + 240) / 60) % 6;
    const lv = l / 100;
    const sv = s / 100;

    let c2 = (2 * lv) - 1;
    if (c2 < 0) {
      c2 = -c2;
    }
    const c = (1.0 - c2) * sv;
    const x = (hs & 1) ? c : 0;
    const m = lv - (0.5 * c);

    let r1, g1, b1;
    switch (hs) {
      case 0:
        r1 = c;
        g1 = x;
        b1 = 0;
        break;
      case 1:
        r1 = x;
        g1 = c;
        b1 = 0;
        break;
      case 2:
        r1 = 0;
        g1 = c;
        b1 = x;
        break;
      case 3:
        r1 = 0;
        g1 = x;
        b1 = c;
        break;
      case 4:
        r1 = x;
        g1 = 0;
        b1 = c;
        break;
      case 5:
        r1 = c;
        g1 = 0;
        b1 = x;
        break;
    }

    const r = ((r1 + m) * 100.0) + 0.5;
    const g = ((g1 + m) * 100.0) + 0.5;
    const b = ((b1 + m) * 100.0) + 0.5;

    // Make sure the calculated value stays within [0,100].
    const clamp = (val) => (val < 0 ? 0 : val > 100 ? 100 : val);
    return [clamp(r), clamp(g), clamp(b), 255];
  }
  /* eslint-enable id-blacklist */

  /**
   * Parse the color control sequence.
   *
   * @return {boolean|undefined} True if we're at the end, or undefined if
   *     waiting for more data.
   */
  parseColor_() {
    let pos = this.pos_;
    let ch = this.buffer_[pos++];
    if (ch != '#') {
      return true;
    }

    const pc = this.parseInt_(pos);
    if (pc === undefined) {
      return undefined;
    }
    ch = pc.ch;
    pos = pc.pos;

    if (ch === undefined) {
      return undefined;
    }
    if (ch != ';') {
      // Color selection.
      this.color_ = pc.int;
      this.pos_ = pos - 1;
      return true;
    } else {
      // Color assignment.
      const pu = this.parseInt_(pos);
      if (pu === undefined) {
        return undefined;
      } else if (pu.ch != ';') {
        return this.endStream_();
      }
      pos = pu.pos;

      const px = this.parseInt_(pos);
      if (px === undefined) {
        return undefined;
      } else if (px.ch != ';') {
        return this.endStream_();
      }
      pos = px.pos;

      const py = this.parseInt_(pos);
      if (py === undefined) {
        return undefined;
      } else if (py.ch != ';') {
        return this.endStream_();
      }
      pos = py.pos;

      const pz = this.parseInt_(pos);
      if (pz === undefined) {
        return undefined;
      }
      pos = pz.pos;

      // Not clear from the spec if a definition also selects the color.
      if (this.colorDefineAlsoSets_) {
        this.color_ = pc.int;
      }

      // Should we check the range of these values?
      if (pu.int === 1) {
        this.colorMap_[pc.int] = this.hlsToRgba(px.int, py.int, pz.int);
      } else if (pu.int === 2) {
        this.colorMap_[pc.int] = [px.int, py.int, pz.int, 255];
      } else {
        console.warn('colormap unknown!');
      }

      // Scale the percentage into the [0..255] range.
      const scale = (percent) => Math.round(percent * 255 / 100);
      const color = this.colorMap_[pc.int];
      for (let i = 0; i < 3; ++i) {
        color[i] = scale(color[i]);
      }

      this.pos_ = pos - 1;
      return true;
    }
  }

  /**
   * Process a carriage return.
   *
   * Move back to the start of the line.
   */
  carriageReturn() {
    this.x_ = 0;
  }

  /**
   * Process a new line.
   *
   * Move to the start of the next line.
   */
  newLine() {
    this.x_ = 0;
    this.y_++;
  }

  /**
   * Process a new sixel.
   *
   * @param {number} sixel The sixel to process.
   */
  processSixel(sixel) {
    if (this.x_ >= this.width) {
      this.width = this.x_ + 1;
    }
    if (this.y_ * 6 >= this.height) {
      this.height = (this.y_ + 1) * 6;
    }

    while (this.data.length <= this.x_) {
      this.data.push([]);
    }

    const row = this.data[this.x_];
    while (row.length <= this.y_) {
      row.push([
        'background', 'background', 'background',
        'background', 'background', 'background',
      ]);
    }

    const cell = row[this.y_];
    const process = (i, bit) => {
      if (sixel & bit) {
        cell[i] = this.color_;
      } else if (this.skipColorIsBackground_) {
        cell[i] = 'background';
      }
    };
    process(0, 0x1);
    process(1, 0x2);
    process(2, 0x4);
    process(3, 0x8);
    process(4, 0x10);
    process(5, 0x20);

    this.x_++;
  }

  /**
   * Process a new sixel multiple times.
   *
   * @param {number} count How many times to repeat the sixel.
   * @param {number} sixel The sixel to process.
   */
  processRepeat(count, sixel) {
    for (let i = 0; i < count; ++i) {
      this.processSixel(sixel);
    }
  }

  /**
   * Process the sixel data stream (with sixel control sequences).
   *
   * @return {boolean|undefined} True if we're at the end, or undefined if
   *     waiting for more data.
   */
  parseStream_() {
    while (this.pos_ < this.buffer_.length) {
      const startPos = this.pos_;
      let pos = this.pos_;
      const ch = this.buffer_[pos++];
      switch (ch) {
        // Graphics Repeat Introducer.
        case '!': {
          const ret = this.parseRepeat_();
          if (ret === undefined) {
            return ret;
          }
          break;
        }

        // Color Introducer.
        case '#': {
          const ret = this.parseColor_();
          if (ret === undefined) {
            return ret;
          }
          break;
        }

        // Graphics Carriage Return.
        case '$':
          this.carriageReturn();
          this.pos_ = pos;
          break;

        // Graphics New Line.
        case '-':
          this.newLine();
          this.pos_ = pos;
          break;

        // Everything else.  Valid chars are sixels, while the rest abort.
        default:
          if (ch >= '\x3f' && ch <= '\x7e') {
            this.processSixel(ch.codePointAt(0) - 0x3f);
            this.pos_ = pos;
          } else {
            return this.endStream_();
          }
          break;
      }

      // If we haven't made progress, then abort and wait for more data.
      if (startPos === this.pos_) {
        break;
      }
    }

    return undefined;
  }

  /**
   * When we've hit the end of the stream.
   *
   * @return {boolean} True to indicate we're at the end of the stream.
   */
  endStream_() {
    this.parse_ = function() {};
    this.buffer_ = this.buffer_.slice(this.pos_);
    this.pos_ = 0;

    return true;
  }

  /**
   * Write image out to the canvas.
   *
   * @param {!HTMLCanvasElement} canvas The HTML canvas element to write to.
   */
  outputCanvas(canvas) {
    // If there's no data here, then don't try to create anything.
    if (!this.width || !this.height) {
      return;
    }

    canvas.width = this.width;
    canvas.height = this.height;

    const context = canvas.getContext('2d');
    const imageData = context.createImageData(canvas.width, canvas.height);

    // Walk the stored data in the order ImageData expects.
    let i = 0;
    for (let y = 0; y < this.height / 6; ++y) {
      for (let s = 0; s < 6; ++s) {
        for (let x = 0; x < this.width; ++x) {
          let c;
          const row = this.data[x];
          if (row !== undefined && y < row.length) {
            const cell = row[y];
            c = cell[s];
            if (!(c in this.colorMap_)) {
              c = 'unset';
            }
          } else {
            c = 'background';
          }

          const color = this.colorMap_[c];
          imageData.data[i + 0] = color[0];
          imageData.data[i + 1] = color[1];
          imageData.data[i + 2] = color[2];
          imageData.data[i + 3] = color[3];
          i += 4;
        }
      }
    }

    context.putImageData(imageData, 0, 0);
  }

  /**
   * Convert image data to a JSON compatible format.
   *
   * @return {!Array<!Array<number>>} The JSON data.
   */
  outputJson() {
    const ret = new Array(this.width);
    for (let x = 0; x < this.width; ++x) {
      ret[x] = new Array(this.height);
    }

    for (let x = 0; x < this.width; ++x) {
      for (let y = 0; y < this.height; ++y) {
        for (let s = 0; s < 6; ++s) {
          let val = -1;

          const row = this.data[x];
          if (row !== undefined) {
            const cell = row[y / 6];
            if (cell !== undefined) {
              val = this.data[x][y / 6][s];
              if (val === 'background') {
                val = -1;
              }
            }
          }

          ret[x][y] = val;
        }
      }
    }

    return ret;
  }
}
