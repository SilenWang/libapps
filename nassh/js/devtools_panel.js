// Copyright 2017 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

/**
 * @fileoverview: Logic for the custom Secure Shell devtools panel.  This is
 *                part of the Chrome Developer Tools (JavaScript console).
 */

// The default theme lines up with the default MD theme.  If they're using a
// dark one, change the theme colors to match.
if (chrome.devtools.panels.themeName == 'dark')
  document.documentElement.className = 'mdc-theme--dark';

if (typeof nassh == 'undefined')
  var nassh = {};
nassh.devtools = {};
nassh.devtools.terminal = {};

function termEval(code, callback) {
  console.debug(code);
  chrome.devtools.inspectedWindow.eval(code, function(result, exceptionInfo) {
    console.debug('result', result);
    if (callback)
      callback(result, exceptionInfo);
  });
}

function termCall() {
  termEval('term_.' + this.id + '()', () => sync());
}

function termToggle() {
  termEval('term_.' + this.id + '(' + this.checked + ')');
}

function termSelect() {
  termEval('term_.' + this.id + ' = "' + this.MDCSelect.value + '"');
}

/**
 * Sync the terminal state to the form.
 */
var syncVars = {
    'select': {},
    'switch': {},
};
function sync() {
  var selectKeys = Object.keys(syncVars['select']);
  var selectVars = selectKeys.map((key) => 'term_.' + syncVars['select'][key].id);
/*
  termEval(
      '[' + selectVars.join(',') + ']',
      function(result) {
        for (var i = 0; i < selectKeys.length; ++i)
          syncVars['select'][key]
        document.getElementById('vt.GL').MDCSelect.selectedIndex = result[0][1];
        document.getElementById('vt.GR').MDCSelect.selectedIndex = result[1][1];
      }
  );
*/

  var switchKeys = Object.keys(syncVars['switch']);
  var switchVars = switchKeys.map((key) => 'term_.' + syncVars['switch'][key].getAttribute('nassh-var'));
  termEval(
      '[' + switchVars.join(',') + ']',
      function(result) {
        for (var i = 0; i < switchKeys.length; ++i) {
          var key = switchKeys[i];
          var ele = syncVars['switch'][key];
          ele.checked = result[i];
        }
      }
  );

/*
  termEval(
      'Object.keys(term_.vt.characterMaps.maps_)',
      function(result) {
        for (var i = 0; i < 4; ++i) {
          var select = document.getElementyById('vt.G' + i);
          
        }
      });
*/
}

/**
 * Keep resyncing the terminal state.
 */
function continuousSync() {
  sync();
  setTimeout(continuousSync, 5000);
}

function buildSwitch(id, opt_label) {
  // <div class="mdc-switch">
  var div = document.createElement('div');
  div.className = 'mdc-switch';

  //  <input type="checkbox" id="basic-switch" class="mdc-switch__native-control" />
  var input = document.createElement('input');
  input.type = 'checkbox';
  input.id = id;
  input.className = 'mdc-switch__native-control';
  input.onchange = termToggle;
  div.appendChild(input);

  //  <div class="mdc-switch__background">
  //   <div class="mdc-switch__knob"></div>
  //  </div>
  var divBg = document.createElement('div');
  divBg.className = 'mdc-switch__background';
  var divKnob = document.createElement('div');
  divKnob.className = 'mdc-switch__knob';
  divBg.appendChild(divKnob);
  div.appendChild(divBg);

  return {switch: div, input: input};
      ele.appendChild(div);
      var label = document.createElement('label');
      label.for = fieldId;
      label.className = 'mdc-switch-label';
      label.innerText = text;
}

function buildField(listItem, sectionId, field, id, text, values) {
  var fieldId = sectionId + '.' + id;
  var ele;

  switch (field) {
    case 'button':
      var span = document.createElement('span');
      span.className = 'mdc-list-item__text';
      span.innerText = text;
      // Append detailed text here.
      var spanDocs = document.createElement('span');
      spanDocs.className = 'mdc-list-item__text__secondary';
      spanDocs.innerText = 'This is what this stuff does';
      span.appendChild(spanDocs);
      listItem.appendChild(span);

      ele = document.createElement('span');
      ele.className = 'mdc-list-item__end-detail';

      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'mdc-button mdc-button--raised mdc-button--primary'
      button.id = fieldId;
      button.innerText = 'Execute';
      button.onclick = termCall;

      ele.appendChild(button);
      break;

    case 'buttonf':
      ele = document.createElement('button');
      ele.type = 'button';
      ele.className = 'mdc-button mdc-button--raised mdc-button--primary'
      ele.id = fieldId;
      ele.innerText = text;
      ele.onclick = termCall;
      break;

    case 'switch':
      var span = document.createElement('span');
      span.className = 'mdc-list-item__text';
      span.innerText = text;
      // Append detailed text here.
      var spanDocs = document.createElement('span');
      spanDocs.className = 'mdc-list-item__text__secondary';
      spanDocs.innerText = 'This is what this stuff does';
      span.appendChild(spanDocs);
      listItem.appendChild(span);

      ele = document.createElement('span');
      ele.className = 'mdc-list-item__end-detail';

      var switchEle = buildSwitch(fieldId);
      switchEle.input.setAttribute('nassh-var', values);
      ele.appendChild(switchEle.switch);

      if (values)
        syncVars['switch'][fieldId] = switchEle.input;
      break;

    case 'switchf':
      ele = document.createElement('span');
      var div = document.createElement('div');
      div.className = 'mdc-switch';
      var input = document.createElement('input');
      input.type = 'checkbox';
      input.id = fieldId;
      input.className = 'mdc-switch__native-control';
      input.onchange = termToggle;
      input.setAttribute('nassh-var', values);
      div.appendChild(input);
      var divBg = document.createElement('div');
      divBg.className = 'mdc-switch__background';
      var divKnob = document.createElement('div');
      divKnob.className = 'mdc-switch__knob';
      divBg.appendChild(divKnob);
      div.appendChild(divBg);
      ele.appendChild(div);
      var label = document.createElement('label');
      label.for = fieldId;
      label.className = 'mdc-switch-label';
      label.innerText = text;
      ele.appendChild(label);
      if (values)
        syncVars['switch'][fieldId] = input;
      break;

    case 'select':
      ele = document.createElement('div');
      ele.className = 'mdc-form-field mdc-form-field--align-end';

      var divSelect = document.createElement('div');
      divSelect.className = 'mdc-select';
      divSelect.setAttribute('role', 'listbox');
      divSelect.setAttribute('data-mdc-auto-init', 'MDCSelect');
      divSelect.tabindex = '0';
      divSelect.id = fieldId;
      var spanSelected = document.createElement('span');
      spanSelected.className = 'mdc-select__selected-text';
      divSelect.appendChild(spanSelected);
      var divMenu = document.createElement('div');
      divMenu.className = 'mdc-simple-menu mdc-select__menu';
      var ulList = document.createElement('ul');
      ulList.className = 'mdc-list mdc-simple-menu__items';
      if (values)
        values.forEach((v) => {
          var li = document.createElement('li');
          li.className = 'mdc-list-item';
          li.setAttribute('role', 'option');
          li.id = v;
          li.innerText = v;
          li.tabindex = '0';
          ulList.appendChild(li);
        });
      divMenu.appendChild(ulList);
      divSelect.appendChild(divMenu);
      ele.appendChild(divSelect);

      var label = document.createElement('label');
      label.for = fieldId;
      label.innerText = text;
      ele.appendChild(label);

      divSelect.addEventListener('MDCSelect:change', termSelect);

      syncVars['select'][fieldId] = divSelect;
      break;
  }

  return ele;
}

function buildSection(id, fields) {
  var section = document.getElementById(id);
  var list = document.createElement('ul');
  list.className = 'mdc-list mdc-list--two-line mdc-list--dense';
  var sep = 0;
  fields.forEach((field) => {
    var li = document.createElement('li');
    li.className = 'mdc-list-item';
    li.appendChild(buildField(li, id, ...field));
    list.appendChild(li);

    if ((++sep % 3) == 0) {
      li = document.createElement('li');
      li.className = 'mdc-list-divider';
      li.setAttribute('role', 'separator');
      list.appendChild(li);
    }
  });
  section.appendChild(list);
}

function buildPageVt() {
  buildSection('vt', [
      ['button', 'reset', 'Reset (VT)'],
      ['select', 'GL', 'GL', ['G0', 'G1', 'G2', 'G3']],
      ['select', 'GR', 'GR', ['G0', 'G1', 'G2', 'G3']],
      ['select', 'G0', 'G0'],
      ['select', 'G1', 'G1'],
      ['select', 'G2', 'G2'],
      ['select', 'G3', 'G3'],
  ]);
}

function buildPageVtTerminal() {
  buildSection('vt.terminal', [
      ['button', 'clear', 'Clear'],
      ['button', 'paste', 'Paste'],
      ['button', 'reset', 'Reset (full)'],
      ['button', 'softReset', 'Reset (soft)'],
      ['button', 'ringBell', 'Ring Bell'],
      ['switch', 'setAlternateMode', 'Alternate Mode', 'vt.terminal.options_.bracketedPaste'],
      ['switch', 'setAutoCarriageReturn', 'Auto Carriage Return', 'vt.terminal.options_.autoCarriageReturn'],
      ['switch', 'setBracketedPaste', 'Bracketed Paste'],
      ['switch', 'setCursorBlink', 'Cursor Blink', 'vt.terminal.options_.cursorBlink'],
      ['switch', 'setCursorVisible', 'Cursor Visible', 'vt.terminal.options_.cursorVisible'],
      ['switch', 'setInsertMode', 'Insert Mode', 'vt.terminal.options_.insertMode'],
      ['switch', 'setSelectionEnabled', 'Mouse Selection', 'vt.terminal.enableMouseDragScroll'],
      ['switch', 'setOriginMode', 'Origin Mode', 'vt.terminal.options_.originMode'],
      ['switch', 'setReverseVideo', 'Reverse Video', 'vt.terminal.options_.reverseVideo'],
      ['switch', 'setScrollbarVisible', 'Scrollbar Visible'],
      ['switch', 'setWraparound', 'Wraparound', 'vt.terminal.options_.wraparound'],
  ]);
}

function buildPage() {
  buildPageVt();
  buildPageVtTerminal();
}

window.onload = function() {
  var i;

  buildPage();

  continuousSync();

/*
  var selects = document.querySelectorAll('div[class="mdc-select"]');
  for (i = 0; i < selects.length; ++i)
    selects[i].addEventListener('MDCSelect:change', function() {
      termEval('term_.' + this.id + ' = "' + this.MDCSelect.value + '"');
    });
*/
  mdc.autoInit();
};
