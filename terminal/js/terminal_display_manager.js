// Copyright 2019 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview Exports an element: terminal-display-manager.
 *
 * lit-element has not been used for this element, due to its programmatic
 * rendering.
 *
 * @suppress {moduleLoad}
 */
import {html, render} from './lit_element.js';

/**
 * @param {!Array<?>} xs
 * @param {function(?)} compare
 * @return {number}
 */
const binarySearch = (xs, compare) => {
  let l = 0;
  let r = xs.length - 1;
  while (l <= r) {
    const m = Math.floor((l + r) / 2);
    const result = compare(xs[m]);
    if (result < 0) {
      l = m + 1;
    } else if (result > 0) {
      r = m - 1;
    } else {
      return m;
    }
  }
  return l;
};

const managerTemplate = html`
  <style>
    :host {
      display: block;
    }

    #container {
      display: grid;
      height: 100%;
      width: 100%;
    }

    .window {
      box-sizing: border-box;
      height: 100%;
      position: relative;
      width: 100%;
    }

    :host([terminal-splits-enabled="true"]) .window {
      border-bottom: 1px solid grey;
      border-right: 1px solid grey;
    }

    .controls {
      background-color: rgba(0, 0, 0, 0);
      bottom: 0;
      cursor: cell;
      display: none;
      height: 30px;
      left: 0;
      position: absolute;
      right: 0;
      top: 0;
      transition: background-color 2s cubic-bezier(0.22, 0.61, 0.36, 1);
      width: 30px;
      z-index: 1;
    }
    .controls[edge="L"]
      { border-radius: 0 30px 30px 0; right: unset; height: unset; }
    .controls[edge="R"]
      { border-radius: 30px 0 0 30px; left: unset; height: unset; }
    .controls[edge="T"]
      { border-radius: 0 0 30px 30px; bottom: unset; width: unset; }
    .controls[edge="B"]
      { border-radius: 30px 30px 0 0; top: unset; width: unset; }

    :host([terminal-splits-enabled="true"]) .controls {
      display: block;
    }

    .controls:hover {
      background-color: rgb(0, 0, 0, 0.3);
    }
  </style>
  <div id="container">
  </div>
`;

/**
 * @param {string} id
 * @param {function(!Event)} onClick
 * @return {!Element}
 */
const createWindowElement = (id, onClick) => {
  const fragment = new DocumentFragment();
  const template = html`
    <div class="window">
      <div @click="${onClick}" class="controls" edge="L">
      </div>
      <div @click="${onClick}" class="controls" edge="R">
      </div>
      <div @click="${onClick}" class="controls" edge="T">
      </div>
      <div @click="${onClick}" class="controls" edge="B">
      </div>
      <slot name="${id}">
      </slot>
    </div>
  `;
  render(template, fragment);
  return lib.notNull(fragment.firstElementChild);
};

class Quad {
  constructor() {
    this.lastNodeId_ = 0;
    this.lastColumnId_ = 0;
    this.lastRowId_ = 0;
    this.columns = [];
    this.rows = [];
    this.nodes_ = {};
    this.root = new Node(
        this,
        this.makeColumn_(0),
        this.makeColumn_(100),
        this.makeRow_(0),
        this.makeRow_(100));
  }

  getNodeFromElement(element) {
    return this.nodes_[element.getAttribute('terminal-window-id')];
  }

  nodeCreated_(id, node) {
    this.nodes_[id] = node;
  }

  makeNodeId_() { return ++this.lastNodeId_; }

  makeEdge_(id, edges, precedingSpace) {
    const index = binarySearch(edges, (x) => x.precedingSpace - precedingSpace);
    const edge = {id, precedingSpace};
    edges.splice(index, 0, edge);
    return edge;
  }

  makeColumn_(precedingSpace) {
    return this.makeEdge_(
        `c${++this.lastColumnId_}`, this.columns, precedingSpace);
  }

  makeRow_(precedingSpace) {
    return this.makeEdge_(`r${++this.lastRowId_}`, this.rows, precedingSpace);
  }
}

class Node {
  constructor(quad, leftEdge, rightEdge, topEdge, bottomEdge) {
    this.quad_ = quad;
    this.id_ = quad.makeNodeId_();
    this.bottomEdge_ = bottomEdge;
    this.leftEdge_ = leftEdge;
    this.rightEdge_ = rightEdge;
    this.topEdge_ = topEdge;

    this.firstChild_ = null;
    this.lastChild_ = null;

    quad.nodeCreated_(this.id_, this);
  }

  splitHorizontally() {
    lib.assert(this.firstChild_ === null);
    lib.assert(this.lastChild_ === null);

    const midpoint =
        (this.topEdge_.precedingSpace + this.bottomEdge_.precedingSpace) / 2;
    const newEdge = this.quad_.makeRow_(midpoint);
    this.firstChild_ = new Node(
        this.quad_, this.leftEdge_, this.rightEdge_, this.topEdge_, newEdge);
    this.lastChild_ = new Node(
        this.quad_, this.leftEdge_, this.rightEdge_, newEdge, this.bottomEdge_);

    return [this.firstChild_, this.lastChild_];
  }

  splitVertically() {
    lib.assert(this.firstChild_ === null);
    lib.assert(this.lastChild_ === null);

    const midpoint =
        (this.leftEdge_.precedingSpace + this.rightEdge_.precedingSpace) / 2;
    const newEdge = this.quad_.makeColumn_(midpoint);
    this.firstChild_ = new Node(
        this.quad_, this.leftEdge_, newEdge, this.topEdge_, this.bottomEdge_);
    this.lastChild_ = new Node(
        this.quad_, newEdge, this.rightEdge_, this.topEdge_, this.bottomEdge_);

    return [this.firstChild_, this.lastChild_];
  }

  decorateElement(element) {
    element.setAttribute('terminal-window-id', this.id_);
    element.style.gridArea = `${this.topEdge_.id} / ${this.leftEdge_.id} / ${
        this.bottomEdge_.id} / ${this.rightEdge_.id}`;
  }
}

export class TerminalDisplayManagerElement extends HTMLElement {
  static get is() { return 'terminal-display-manager'; }

  constructor() {
    super();

    /** @public {?Quad} */
    this.quad = null;

    this.lastSlotId = 0;
    this.attachShadow({mode: 'open'});
  }

  /** @override */
  connectedCallback() {
    render(managerTemplate, lib.notNull(this.shadowRoot));

    this.quad = new Quad();

    this.updateColumnLineIndices_();
    this.updateRowLineIndices_();

    this.addNewSlot_(this.quad.root);
  }

  /** @override */
  disconnectedCallback() {
    // Cleanup quad as it is reasonably memory heavy.
    this.quad = null;
  }

  updateColumnLineIndices_() {
    this.shadowRoot.getElementById('container').style.gridTemplateColumns =
        this.quad.columns.map((x, i, xs) => !i ? `[${x.id}]` : ` ${
          x.precedingSpace - xs[i - 1].precedingSpace}% [${x.id}]`).join(' ');
  }

  updateRowLineIndices_() {
    this.shadowRoot.getElementById('container').style.gridTemplateRows =
        this.quad.rows.map((x, i, xs) => !i ? `[${x.id}]` : ` ${
          x.precedingSpace - xs[i - 1].precedingSpace}% [${x.id}]`).join(' ');
  }

  /** @param {!Event} event */
  onControlsClick_(event) {
    // |this| is the control element, not the host element.
    const host = this.getRootNode().host;

    if (!host.getAttribute('terminal-splits-enabled')) {
      return;
    }

    const windowEl = this.parentNode;
    const node = host.quad.getNodeFromElement(windowEl);

    let updatedNode = null;
    let newNode = null;

    switch (this.getAttribute('edge')) {
      case 'B':
        [updatedNode, newNode] = node.splitHorizontally();
        host.updateRowLineIndices_();
        break;
      case 'L':
        [newNode, updatedNode] = node.splitVertically();
        host.updateColumnLineIndices_();
        break;
      case 'R':
        [updatedNode, newNode] = node.splitVertically();
        host.updateColumnLineIndices_();
        break;
      case 'T':
        [newNode, updatedNode] = node.splitHorizontally();
        host.updateRowLineIndices_();
        break;
    }

    updatedNode.decorateElement(windowEl);

    host.addNewSlot_(newNode);
  }

  addNewSlot_(node) {
    const id = `tdm-slot-${++this.lastSlotId}`;
    const windowEl = createWindowElement(id, this.onControlsClick_);

    node.decorateElement(windowEl);
    this.shadowRoot.getElementById('container').appendChild(windowEl);

    this.dispatchEvent(
        new CustomEvent('terminal-window-ready', {detail: {slot: id}}));
  }
}
