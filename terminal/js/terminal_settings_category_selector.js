// Copyright 2019 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

TerminalSettingsCategorySelector = (() => {
  "use strict";

  const STYLE = document.createElement('style');
  STYLE.innerText = `
    .terminal_settings_category_selector_list {
      margin: 0;
      padding: 0;
    }

    .terminal_settings_category_selector_listitem {
      margin: 8px 0 0 0;
      padding: 0 40px 0 5px;
      overflow: hidden;
      transition: border-top 130ms ease;
      user-select: none;
      cursor: pointer;
    }

    .terminal_settings_category_selector_listitem > a {
      padding: 0 30px;
      position: relative;
      transition: all 500ms ease;
    }

    .terminal_settings_category_selector_listitem[selected] {
      background-color: rgb(210, 227, 252);
      border-radius: 0 20px 20px 0;
      color: rgb(70, 78, 90);
    }

    .terminal_settings_category_selector_listitem[selected] > a {
      color: rgb(26, 115, 232);
    }
  `;
  document.head.appendChild(STYLE);

  const CATEGORY_SELECTOR_LIST_TEMPLATE = document.createElement('template');
  CATEGORY_SELECTOR_LIST_TEMPLATE.innerHTML = `<ul class="terminal_settings_category_selector_list">
  </ul>`;

  const CATEGORY_SELECTOR_LIST_ITEM_TEMPLATE = document.createElement('template');
  CATEGORY_SELECTOR_LIST_ITEM_TEMPLATE.innerHTML = `<li class="terminal_settings_category_selector_listitem">
    <a></a>
  </li>`;

  class CategorySelector {
    /**
     * @param {Object[]} categories The supported categories.
     * @param {HTMLElement} categorySelectorElement the element that will contain the selector
     * @param {HTMLElement} activeCategoryElement the element that will contain the currently active settings.
     */
    constructor(categories, categorySelectorElement, activeCategoryElement) {
      this.categories_ = categories;
      this.selectorEl_ = categorySelectorElement;
      this.activeEl_ = activeCategoryElement;

      const list = document.importNode(CATEGORY_SELECTOR_LIST_TEMPLATE.content, true);
      for (const category of this.categories_) {
        const listItem = document.importNode(CATEGORY_SELECTOR_LIST_ITEM_TEMPLATE.content, true);
        const li = listItem.querySelector('li');
        li.addEventListener('click', this.selectCategory_.bind(this, li, category));
        li.querySelector('a').appendChild(document.createTextNode(category.NAME));
        list.firstChild.appendChild(listItem);
      }
      this.selectorEl_.appendChild(list);

      this.activeCategory_ = null;
      this.selectCategory_(
        this.selectorEl_.querySelector('.terminal_settings_category_selector_listitem'),
        this.categories_[0]);
    }

    selectCategory_(targetListItem, activeCategory) {
      if (this.activeCategory_ === activeCategory) {
        return;
      }

      while (this.activeEl_.lastChild) {
        this.activeEl_.removeChild(this.activeEl_.lastChild);
      }

      this.selectorEl_
        .querySelectorAll('.terminal_settings_category_selector_listitem[selected]')
        .forEach(el => el.removeAttribute('selected'));
      targetListItem.setAttribute('selected', 'true');
      this.activeCategory_ = new activeCategory(this.activeEl_);
    }
  };

  return CategorySelector;
})();
