// Copyright (c) 2014 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

lib.wc.Tests = new lib.TestManager.Suite('lib.wc.Tests');

lib.wc.Tests.addTest('wcwidth-test', function(result, cx) {
  var ascii_onechar = 'a';
  var ascii_string = 'an ascii string';
  var widechar_onechar = '\u4E2D';
  var widechar_string = '\u4E2D\u6587\u5B57\u4E32';
  var mixed_string = '\u4E2D\u6587 English';
  var null_char = '\u0000';
  var control_char = '\r';

  result.assertEQ(1, lib.wcswidth(ascii_onechar), 'ASCII char has wcwidth 1');
  result.assertEQ(15, lib.wcswidth(ascii_string), 'ASCII string');
  result.assertEQ(2, lib.wcswidth(widechar_onechar),
                  'Chinese char has wcwidth 2');
  result.assertEQ(8, lib.wcswidth(widechar_string), 'Widechar string');
  result.assertEQ(12, lib.wcswidth(mixed_string), 'Mixed string');
  result.assertEQ(0, lib.wcswidth(null_char), 'Null char has wcwdith 0');
  result.assertEQ(-1, lib.wcswidth(control_char),
                  'Control char has wcwidth -1');

  result.pass();
});

lib.wc.Tests.addTest('wcsubstr-test', function(result, cx) {
  var ascii_onechar = '1';
  var ascii_string = '1234567890';
  var widechar_onechar = '\u4E2D';
  var widechar_string = '\u4E2D\u6587\u5B57\u4E32\u4E2D\u6587\u5B57\u4E32';

  result.assertEQ('1', lib.wcsubstr(ascii_onechar, 0, 1));
  result.assertEQ('1', lib.wcsubstr(ascii_onechar, 0, 2));
  result.assertEQ('1', lib.wcsubstr(ascii_onechar, 0));
  result.assertEQ('', lib.wcsubstr(ascii_onechar, 0, 0));
  result.assertEQ('', lib.wcsubstr(ascii_onechar, 1));

  result.assertEQ('1234', lib.wcsubstr(ascii_string, 0, 4));
  result.assertEQ('1234567890', lib.wcsubstr(ascii_string, 0, 11));
  result.assertEQ('5678', lib.wcsubstr(ascii_string, 4, 4));
  result.assertEQ('67890', lib.wcsubstr(ascii_string, 5));
  result.assertEQ('', lib.wcsubstr(ascii_string, 0, 0));
  result.assertEQ('', lib.wcsubstr(ascii_string, 11));

  result.assertEQ('\u4E2D', lib.wcsubstr(widechar_onechar, 0, 2));
  result.assertEQ('\u4E2D', lib.wcsubstr(widechar_onechar, 0, 3));
  result.assertEQ('\u4E2D', lib.wcsubstr(widechar_onechar, 0));
  result.assertEQ('\u4E2D', lib.wcsubstr(widechar_onechar, 1));
  result.assertEQ('', lib.wcsubstr(widechar_onechar, 0, 0));
  result.assertEQ('', lib.wcsubstr(widechar_onechar, 0, 1));
  result.assertEQ('', lib.wcsubstr(widechar_onechar, 2));

  result.assertEQ('\u4E2D\u6587', lib.wcsubstr(widechar_string, 0, 4));
  result.assertEQ('\u4E2D\u6587', lib.wcsubstr(widechar_string, 0, 5));
  result.assertEQ('\u4E2D\u6587\u5B57\u4E32\u4E2D\u6587\u5B57\u4E32',
                  lib.wcsubstr(widechar_string, 0, 17));
  result.assertEQ('\u5B57\u4E32', lib.wcsubstr(widechar_string, 4, 4));
  result.assertEQ('\u5B57\u4E32\u4E2D\u6587\u5B57\u4E32',
                  lib.wcsubstr(widechar_string, 5));
  result.assertEQ('', lib.wcsubstr(widechar_string, 0, 0));
  result.assertEQ('', lib.wcsubstr(widechar_string, 17));

  result.pass();
});

lib.wc.Tests.addTest('wcsubstring-test', function(result, cx) {
  var ascii_string = '1234567890';
  var widechar_string = '\u4E2D\u6587\u5B57\u4E32\u4E2D\u6587\u5B57\u4E32';

  result.assertEQ('345', lib.wcsubstring(ascii_string, 2, 5));
  result.assertEQ('\u6587\u5B57', lib.wcsubstring(widechar_string, 2, 6));
  result.assertEQ('\u6587\u5B57', lib.wcsubstring(widechar_string, 3, 7));

  result.pass();
});
