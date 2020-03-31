// Copyright 2018 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

/**
 * @fileoverview i18n functions test suite.
 */

describe('lib_i18n_tests.js', () => {

/**
 * Basic sanity test.  Hard to validate real values here.
 */
it('getAcceptLanguages', (done) => {
  // Just make sure we're called with an array of some sort.
  lib.i18n.getAcceptLanguages((langs) => {
    assert.isTrue(Array.isArray(langs));
    done();
  });
});

/**
 * Basic sanity test.  Hard to validate real values here.
 */
it('getMessage', () => {
  // There shouldn't be any registered messages.
  assert.equal('', lib.i18n.getMessage('ID'));

  // Check fallback message.
  assert.equal('yes', lib.i18n.getMessage('ID', null, 'yes'));
});

/**
 * Check replacements happen as expected.
 *
 * We don't bother checking lib.i18n.getMessage.
 */
it('replaceReferences', () => {
  // Empty substitutions.
  assert.equal('foba', lib.i18n.replaceReferences('fo$1ba', null));
  assert.equal('foba', lib.i18n.replaceReferences('fo$1ba', undefined));
  assert.equal('foba', lib.i18n.replaceReferences('fo$1ba', []));

  // Too few substitutions.
  assert.equal('foXbar', lib.i18n.replaceReferences('fo$1ba$2r', ['X']));
});

it('resolveLanguage', () => {
  assert.equal('es_419', lib.i18n.resolveLanguage('es-RR'));
  assert.equal('es', lib.i18n.resolveLanguage('es-ES'));
  assert.equal('es', lib.i18n.resolveLanguage('es'));
  assert.equal('pt_PT', lib.i18n.resolveLanguage('pt-RR'));
  assert.equal('pt_BR', lib.i18n.resolveLanguage('pt-BR'));
  assert.equal('pt_BR', lib.i18n.resolveLanguage('pt'));
  assert.equal('zh_TW', lib.i18n.resolveLanguage('zh-TW'));
  assert.equal('zh_TW', lib.i18n.resolveLanguage('zh-HK'));
  assert.equal('zh_TW', lib.i18n.resolveLanguage('zh-MO'));
  assert.equal('zh_CN', lib.i18n.resolveLanguage('zh-RR'));
  assert.equal('zh_CN', lib.i18n.resolveLanguage('zh'));
  assert.equal('en_GB', lib.i18n.resolveLanguage('en-AU'));
  assert.equal('en_GB', lib.i18n.resolveLanguage('en-CA'));
  assert.equal('en_GB', lib.i18n.resolveLanguage('en-IN'));
  assert.equal('en_GB', lib.i18n.resolveLanguage('en-NZ'));
  assert.equal('en_GB', lib.i18n.resolveLanguage('en-ZA'));
  assert.equal('en', lib.i18n.resolveLanguage('en-US'));
  assert.equal('en', lib.i18n.resolveLanguage('en-RR'));
  assert.equal('en', lib.i18n.resolveLanguage('en'));
  assert.equal('ll_RR', lib.i18n.resolveLanguage('ll-RR'));
});
});
