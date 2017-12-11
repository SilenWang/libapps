// Copyright 2017 The Chromium Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

module.exports = {
  'root': true,
  'env': {
    'browser': true,
    // This allows the runtime environment (i.e. objects).
    'es6': true,
  },
  'parserOptions': {
    // This sets the syntax parsing level.
    'ecmaVersion': 2018,
  },
  'rules': {
    // Enabled checks.
    'no-extra-semi': 'error',
    'no-new-wrappers': 'error',
    'semi': ['error', 'always'],

    // TODO(dpapad): Add more checks according to our styleguide.

    // jsixel additions here.
    'array-bracket-spacing': 'error',
    'arrow-parens': ['error', 'always'],
    'arrow-spacing': ['error', {'before': true, 'after': true}],
    'block-spacing': ['error', 'always'],
    'brace-style': 'error',
    'camelcase': 'error',
    // We enable ignoreConsecutiveComments to support consecutive // comments.
    // Otherwise it only supports /*...*/ blocks.
    'capitalized-comments': [
      'error', 'always',
      {
        // We would like to set this to false, but eslint doesn't understand
        // multiline comments that use // (like this comment actually).
        'ignoreConsecutiveComments': true,
      },
    ],
    'comma-dangle': ['error', 'always-multiline'],
    'comma-spacing': 'error',
    'comma-style': 'error',
    'consistent-return': 'error',
    'consistent-this': ['error', 'self'],
    'curly': 'error',
    'eol-last': 'error',
    'func-call-spacing': 'error',
    'generator-star-spacing': ['error', 'after'],
    'implicit-arrow-linebreak': 'error',
    'indent': [
      'error', 2, {
        'CallExpression': {'arguments': 2},
//        'CallExpression': {'arguments': 'first'},
        'FunctionDeclaration': {'parameters': 2, 'body': 1},
//        'FunctionDeclaration': {'parameters': 'first', 'body': 1},
        'FunctionExpression': {'parameters': 2, 'body': 1},
        'SwitchCase': 1,
      },
    ],
    'keyword-spacing': 'error',
    'line-comment-position': 'error',
    'linebreak-style': 'error',
    'lines-between-class-members': 'error',
    'max-len': ['error', {'code': 80, 'ignoreUrls': true}],
    'max-statements-per-line': 'error',
    'new-cap': 'error',
    'new-parens': 'error',
    'no-alert': 'error',
    'no-catch-shadow': 'error',
    'no-cond-assign': 'error',
    'no-confusing-arrow': ['error', {'allowParens': true}],
    'no-const-assign': 'error',
    'no-control-regex': 'error',
    'no-debugger': 'error',
    'no-dupe-args': 'error',
    'no-dupe-class-members': 'error',
    'no-dupe-keys': 'error',
    'no-duplicate-case': 'error',
    'no-empty-character-class': 'error',
    'no-eval': 'error',
    'no-ex-assign': 'error',
    // We'd like to enable 'all', but there's no way to allow in tertiary
    // statements like: (hs & 1) ? c : 0;.
    // We can disable nestedBinaryExpressions for (i / 3) % 6.
    'no-extra-parens': ['error', 'functions'],
    'no-implied-eval': 'error',
    'no-inline-comments': 'error',
    'no-invalid-regexp': 'error',
    'no-invalid-this': 'error',
    'no-irregular-whitespace': 'error',
    'no-label-var': 'error',
    'no-mixed-operators': 'error',
    'no-mixed-spaces-and-tabs': 'error',
    'no-multi-assign': 'error',
    'no-multi-spaces': 'error',
    'no-multiple-empty-lines': 'error',
    'no-new': 'error',
    'no-new-func': 'error',
    'no-new-object': 'error',
    // Set .prototype and .constructor instead.
    'no-proto': 'error',
    'no-return-assign': 'error',
    'no-return-await': 'error',
    'no-script-url': 'error',
    'no-self-assign': 'error',
    'no-self-compare': 'error',
    'no-sequences': 'error',
    'no-shadow': 'error',
    'no-shadow-restricted-names': 'error',
    'no-tabs': 'error',
    'no-template-curly-in-string': 'error',
    'no-throw-literal': 'error',
    'no-trailing-spaces': 'error',
    'no-undef': 'error',
    'no-unexpected-multiline': 'error',
    'no-unmodified-loop-condition': 'error',
    'no-unneeded-ternary': 'error',
    'no-unreachable': 'error',
    'no-unused-expressions': 'error',
    'no-unused-vars': [
      'error', {
        'argsIgnorePattern': '^_',
        'caughtErrorsIgnorePattern': '^_',
      },
    ],
    'no-use-before-define': 'error',
    'no-useless-call': 'error',
    'no-useless-concat': 'error',
    'no-useless-escape': 'error',
    'no-useless-return': 'error',
    'no-var': 'error',
    'no-void': 'error',
    // We allow TODO comments.
    'no-warning-comments': [
      'error', {
        'terms': ['fix', 'fixme', 'xxx'],
      },
    ],
    'no-whitespace-before-property': 'error',
    'no-with': 'error',
    'object-curly-newline': ['error', {'consistent': true}],
    'object-curly-spacing': 'error',
    'one-var-declaration-per-line': 'error',
    'operator-linebreak': 'error',
    'padded-blocks': ['error', 'never'],
    'prefer-const': 'error',
    'prefer-numeric-literals': 'error',
    'prefer-object-spread': 'error',
    'prefer-spread': 'error',
    'prefer-template': 'error',
    'quote-props': ['error', 'consistent'],
    'quotes': [
      'error', 'single',
      {'avoidEscape': true, 'allowTemplateLiterals': true},
    ],
    'radix': 'error',
    'require-await': 'error',
    'require-jsdoc': 'error',
    'rest-spread-spacing': 'error',
    'semi-spacing': 'error',
    'semi-style': ['error', 'last'],
    'space-before-function-paren': [
      'error',
      {'anonymous': 'never', 'named': 'never', 'asyncArrow': 'always'},
    ],
    'space-in-parens': ['error', 'never'],
    'space-infix-ops': 'error',
    'space-unary-ops': 'error',
    'spaced-comment': ['error', 'always'],
    'switch-colon-spacing': ['error', {'after': true, 'before': false}],
    'symbol-description': 'error',
    'template-curly-spacing': ['error', 'never'],
    'unicode-bom': ['error', 'never'],
    'use-isnan': 'error',
    'valid-jsdoc': [
      'error',
      {
        'prefer': {
          'arg': 'param',
          'argument': 'param',
          'params': 'param',
          'returns': 'return',
        },
        'preferType': {
          'object': 'Object',
          'String': 'string',
        },
        'requireReturn': false,
        'requireReturnDescription': false,
      },
    ],
    'valid-typeof': 'error',
    'yoda': 'error',
  },
};
