// Copyright (c) 2012 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview Storage for canned resources.
 *
 * These are usually non-JavaScript things that are collected during a build
 * step and converted into a series of 'lib.resource.add(...)' calls.  See
 * the "@resource" directive from libdot/bin/concat for the canonical use
 * case.
 *
 * This is global storage, so you should prefix your resource names to avoid
 * collisions.
 */

import * as lib from './index.js';

const resources_ = {};

/** @typedef {{type: string, name: string, data: *}} */
let ResourceRecord;

/**
 * Add a resource.
 *
 * @param {string} name A name for the resource.  You should prefix this to
 *     avoid collisions with resources from a shared library.
 * @param {string} type A mime type for the resource, or "raw" if not
 *     applicable.
 * @param {*} data The value of the resource.
 */
export function add(name, type, data) {
  resources_[name] = {
    type: type,
    name: name,
    data: data,
  };
}

/**
 * Retrieve a resource record.
 *
 * The resource data is stored on the "data" property of the returned object.
 *
 * @param {string} name The name of the resource to get.
 * @param {!ResourceRecord=} defaultValue The value to return if
 *     the resource is not defined.
 * @return {!ResourceRecord} The matching resource if it exists.
 */
export function get(name, defaultValue) {
  if (!(name in resources_)) {
    lib.assert(defaultValue !== undefined);
    return defaultValue;
  }

  return resources_[name];
}

/**
 * @param {string} name The name of the resource to get.
 * @return {string} The resource data.
 */
lib.resource.getText = function(name) {
  const resource = lib.resource.resources_[name];
  if (resource === undefined) {
    throw new Error(`Error: Resource "${name}" does not exist`);
  }
  if (!resource.type.startsWith('text/') &&
      !resource.type.startsWith('image/svg')) {
    throw new Error(`Error: Resource "${name}" is not of type string`);
  }

  return String(lib.resource.resources_[name].data);
};

/**
 * Retrieve resource data.
 *
 * @param {string} name The name of the resource to get.
 * @param {*=} defaultValue The value to return if the resource is not defined.
 * @return {*} The resource data.
 */
export function getData(name, defaultValue) {
  if (!(name in resources_)) {
    return defaultValue;
  }

  return resources_[name].data;
}

/**
 * Retrieve resource as a data: url.
 *
 * @param {string} name The name of the resource to get.
 * @param {!ResourceRecord=} defaultValue The value to return if
 *     the resource is not defined.
 * @return {string} A data: url encoded version of the resource.
 */
export function getDataUrl(name, defaultValue) {
  const resource = get(name, defaultValue);
  return 'data:' + resource.type + ',' + resource.data;
}
