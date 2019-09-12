// Copyright 2019 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

window.CollapsibleWindows = (() => {
  "use strict";

  // TODO move to common list util
  const STYLE = document.createElement('style');
  STYLE.innerText = `
    .collapsible_window_list {
      padding: 0;
      margin: 0 40px;
    }

    .collapsible_window_listitem {
      list-style: none;
      border-bottom: 1px solid rgba(222, 222, 222, 1);
      position: relative;
      padding: 10px;
      margin: 0;
    }

    .collapsible_window_listitem_name {
      user-select: none;
      cursor: pointer;
    }

    .collapsible_window_listitem > .collapsible_window_listitem_name:after {
      content: "▼";
      float: right;
    }

    .collapsible_window_listitem[expanded] > .collapsible_window_listitem_name:after {
      content: "▲";
    }

    .collapsible_window_listitem_body {
      display: none;
      padding: 0 50px;
    }

    .collapsible_window_listitem[expanded] > .collapsible_window_listitem_body {
      display: block;
    }
  `;
  document.head.appendChild(STYLE);

  const LIST_TEMPLATE = document.createElement('template');
  LIST_TEMPLATE.innerHTML = `<ul class="collapsible_window_list">
  </ul>`;

  const LISTITEM_TEMPLATE = document.createElement('template');
  LISTITEM_TEMPLATE.innerHTML = `<li class="collapsible_window_listitem">
        <div class="collapsible_window_listitem_name"></div>
        <div class="collapsible_window_listitem_body"></div>
    </li>`;

    const toggleExpanded = (event) => {
    const list_item_element = event.target.parentNode;
        const was_expanded = list_item_element.hasAttribute('expanded');
    list_item_element
      .parentNode
            .querySelectorAll('.collapsible_window_listitem[expanded]')
            .forEach(el => el.removeAttribute('expanded'));
        if (!was_expanded) {
            list_item_element.setAttribute('expanded', 'true');
        }
    };

  class CollapsibleWindows {
    /**
     * @param {{String, String}[]} configs
     */
        static create(id, configs) {
            const contents = document.importNode(LIST_TEMPLATE.content, true);

            const list = contents.querySelector('.collapsible_window_list');
            list.id = id;

            configs.map(({name, id}) => {
                const list_item_el = document.importNode(LISTITEM_TEMPLATE.content, true);
                const name_el = list_item_el.querySelector('.collapsible_window_listitem_name');
                const body_el = list_item_el.querySelector('.collapsible_window_listitem_body');

                name_el.appendChild(document.createTextNode(name));
                name_el.addEventListener('click', toggleExpanded);

                body_el.id = id;

                list.appendChild(list_item_el);
            });
            return list;
    }
  };

  return CollapsibleWindows;
})();
