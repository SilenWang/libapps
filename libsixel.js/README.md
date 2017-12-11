# libsixel.js: Sixel Graphics in JavaScript

Sixel graphics are a way to transmit graphical data in a text format.
It first showed up in the late 1980s with the VT330 from DEC.

Basically, it's a way of generating arbitrary graphics in terminal emulators.

This is a JavaScript implementation.

## API

This library is contained in a single file: [`libsixel.js`](./js/libsixel.js).

It exports a single object: `Libsixel`.

```javascript
// Get the sixel data from somewhere.
const data = '...';

// Create the new sixel object.
const sixel = new Libsixel();

// Let it parse the sixel data.
sixel.parse(data);

// Output the image to an html canvas object.
const canvas = document.createElement('canvas');
sixel.outputCanvas(canvas);
document.body.appendChild(canvas);
```

## Tests

You can use `./bin/load_test.sh` to run all the tests.

Data files are kept in [test_data/](./test_data/).
The parsed JSON output are compressed to save on size.

The source/raw sixel images all have `.six` suffixes.

## References

For more details, check out these docs:

* [VT330 Sixel Manual](https://vt100.net/docs/vt3xx-gp/chapter14.html)
* [Sixel Wikipedia page](https://en.wikipedia.org/wiki/Sixel)
* [libsixel](https://saitoha.github.io/libsixel/)
* [Write up of the Sixel format](./doc/all-about-sixels.txt)
