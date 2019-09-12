// Copyright 2019 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

window.TerminalSettingsPreferenceManager = (() => {
  const callbacks = {};
  let hterm_pm = null;
  lib.registerInit('TerminalSettingsPreferenceManager', (done) => {
    // Don't set |hterm_pm| until the storage is ready.
    const new_hterm_pm = new hterm.PreferenceManager('default');
    new_hterm_pm.readStorage(() => {
      hterm_pm = new_hterm_pm;
      for (const key in callbacks) {
        const value = hterm_pm.get(key);
        for (const callback of callbacks[key]) {
          callback(value);
        }
      }
      hterm_pm.addObservers(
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

      if (hterm_pm) {
        callback(hterm_pm.get(key));
      }
    }

    static stopTracking(key, callback) {
      callbacks[key].splice(callbacks[key].indexOf(callback), 1);
    }

    static set(key, value) {
      hterm_pm.set(key, value);
    }

    static get(key) {
      return hterm_pm.get(key);
    }

    static decodeColor(value) {
      const color = lib.colors.normalizeCSS(value);
      if (color === null) {
        return null;
      }
      const rgb = lib.colors.crackRGB(color);
      if (rgb === null) {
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
