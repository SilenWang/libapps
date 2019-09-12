// Copyright 2019 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

window.TerminalSettingsPreferenceManager = (() => {
  const callbacks = {};
  let htermPm = null;
  lib.registerInit('TerminalSettingsPreferenceManager', (done) => {
    // Don't set |htermPm| until the storage is ready.
    const newHtermPm = new hterm.PreferenceManager('default');
    newHtermPm.readStorage(() => {
      htermPm = newHtermPm;
      for (const key in callbacks) {
        const value = htermPm.get(key);
        for (const callback of callbacks[key]) {
          callback(value);
        }
      }
      htermPm.addObservers(
          (key, value) =>
              (callbacks[key] || []).forEach(callback => callback(value)));
      done();
    });
  });

  class TerminalSettingsPreferenceManager {
    static track(key, callback) {
      if (key in callbacks) {
        callbacks[key].push(callback);
      } else {
        callbacks[key] = [callback];
      }

      if (htermPm) {
        callback(htermPm.get(key));
      }
    }

    static stopTracking(key, callback) {
      callbacks[key].splice(callbacks[key].indexOf(callback), 1);
    }

    static set(key, value) {
      htermPm.set(key, value);
    }

    static get(key) {
      return htermPm.get(key);
    }

    static decodeColor(value) {
      const color = lib.colors.normalizeCSS(value);
      if (color === null) {
        console.warn(`Unable to normalize color: ${value}`);
        return null;
      }
      const rgb = lib.colors.crackRGB(color);
      if (rgb === null) {
        console.warn(`Unable to split rgba: ${value}/${color}`);
        return null;
      }
      return {red: +rgb[0], green: +rgb[1], blue: +rgb[2], alpha: +rgb[3]};
    }

    static encodeColor(rgba) {
      return `rgba(${Math.round(rgba.red)},${Math.round(rgba.green)},${Math.round(rgba.blue)},${rgba.alpha})`
    }

    static decodeBoolean(value) {
      switch (value) {
        case true:
        case "true":
          return true;
        case false:
        case "false":
          return false;
        case null:
        case "null":
          return null;
        default:
          console.warn(`Unable to decode boolean: ${value}`);
          return null;
      }
    }
  };

  return TerminalSettingsPreferenceManager;
})();
