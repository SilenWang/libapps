// Copyright 2022 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

/**
 * @fileoverview Manages and reports Google session metrics. The reporter will
 * only ever be used for internal Google users accessing remote machines through
 * Corp SSH relays. It will never be used for non-Googlers.
 */

/**
 * Host and client metadata.
 *
 * @typedef {{
 *     ssh_client: string,
 *     host_zone: string,
 *     connection_phase: string,
 *     client_os: string,
 *     infra_provider: string,
 *     client_corp_status: string,
 * }}
 */
nassh.goog.Metadata;

/**
 * Reports Google session metrics.
 */
nassh.goog.GoogMetricsReporter = class {
  /**
   * @param {!hterm.Terminal.IO} io hterm.Terminal.IO instance.
   * @param {string} hostname Name of remote host.
   */
  constructor(io, hostname) {
    /**
     * Contains metadata to attach to each report sent via go/monapi.
     *
     * @type {?nassh.goog.Metadata}
     */
    this.metadata = null;

    /**
     * @type {!nassh.goog.Distribution}
     */
    this.distribution = new nassh.goog.Distribution();

    /**
     * True if at least 1 report has been sent to go/monapi successfuly.
     */
    this.firstReportIsSent = false;

    /**
     * True if this.metadata has been populated successfully.
     */
    this.metadataIsReady = false;

    /**
     * hterm.Terminal.IO instance.
     *
     * @type {!hterm.Terminal.IO}
     */
    this.io = io;

    /**
     * Name of remote host.
     *
     * @type {string}
     */
    this.hostname = hostname;
  }

  /**
   * Check whether all permissions required for the reporter exist.
   *
   * @return {!Promise<boolean>}
   */
  async checkPermissions() {
    const permissions = {
      permissions: [],
      origins: [this.CLOUDTOP_API_ORIGIN, this.UBERPROXY_DEBUG_ORIGIN],
    };
    return new Promise((resolve) => {
      chrome.permissions.contains(permissions, function(contains) {
        resolve(contains);
      });
    });
  }

  /**
   * Gets permissions to access API endpoints. If successful, fetches metadata.
   */
  async requestPermissionsAndInitClientMetadata() {
    // Construct prompt.
    const container = document.createElement('div');
    const prompt = document.createElement('p');
    prompt.style.fontWeight = 'bold';
    prompt.style.textAlign = 'center';
    prompt.textContent = this.PERMISSIONS_PROMPT;
    container.appendChild(prompt);

    const yesButton = document.createElement('button');
    yesButton.style.marginRight = '10px';
    yesButton.textContent = 'Yes';

    const noButton = document.createElement('button');
    noButton.style.marginLeft = '10px';
    noButton.textContent = 'No';

    const buttonContainer = document.createElement('div');
    buttonContainer.style.width = 'fit-content';
    buttonContainer.style.margin = '0 auto';
    buttonContainer.appendChild(yesButton);
    buttonContainer.appendChild(noButton);
    container.append(buttonContainer);

    // Request permissions.
    this.io.showOverlay(container, null);

    yesButton.addEventListener('click', () => {
      const permissions = {
        permissions: [],
        origins: [this.CLOUDTOP_API_ORIGIN, this.UBERPROXY_DEBUG_ORIGIN],
      };
      chrome.permissions.request(permissions, (granted) => {
        if (granted) {
          this.initClientMetadata();
          this.io.hideOverlay();
        }
      });
    });

    noButton.addEventListener('click', () => {
      this.io.hideOverlay();
    });
  }

  /**
   * Gathers all metadata associated with the host and client. Sets
   * this.metadataIsReady to true once completed.
   */
  async initClientMetadata() {
    if (this.getInfraProvider_(this.hostname) === 'cloud') {
      this.metadata = {
        host_zone: await this.getHostZone_(this.hostname),
        client_corp_status: await this.getClientCorpStatus_(),
        client_os: hterm.os,
        infra_provider: 'cloud',
        ssh_client: this.getSshClient_(),
        connection_phase: this.getConnectionPhase_(),
      };
      this.metadataIsReady = true;
    } else {
      this.metadataIsReady = false;
    }
    // TODO(eizihirwe): Include physical workstations in metric reports.
}

  /**
   * Adds value to distribution, and sends distribution to Monarch every 30s.
   * If metadata is not ready, incoming latency values will not be reported.
   *
   * @param {number} latency Value to add to distribution.
   */
  reportLatency(latency) {
    if (!this.metadataIsReady) {
      return;
    }
    this.distribution.addSample_(latency);
    // TODO(eizihirwe): Once metadata is ready, send samples every 30s.
  }

  /**
   * Gets GCE zone where host is located.
   *
   * @param {string} hostname Name of remote host.
   * @return {!Promise<string>} GCE zone.
   */
  async getHostZone_(hostname) {
    return fetch(this.CLOUDTOP_API_LIST_INSTANCES, {
      method: 'POST',
      body: this.CLOUDTOP_PAYLOAD,
      headers: {
        'X-Goog-Api-Key': this.CLOUDTOP_API_KEY,
      },
    }).then((response) => response.json())
      .then((data) => {
        const foundInstances = data['instances'];
        return this.findHostInstanceZone_(foundInstances, hostname);
      })
      .catch(() => {
        return 'unknown';
      });
  }

  /**
   * Finds the GCE zone of the instance with the given hostname.
   *
   * @param {!Array<!Object>|undefined} instances Array of instances assigned to
   *     the user.
   * @param {string} hostname Name of remote host.
   * @return {string} GCE zone of the instance, 'unknown' if the instance is not
   *     found.
   */
  findHostInstanceZone_(instances, hostname) {
    if (!instances) {
      return 'unknown';
    }
    const hostInstance = instances.filter((instance) => {
      return instance['primaryFqdn'] === hostname;
    });

    const zone = hostInstance[0]?.['location']?.['zone']?.['gceZone'];
    return zone ? zone : 'unknown';
  }

  /**
   * Identifies whether the client is on a Corp network.
   *
   * @return {!Promise<string>} 'on-corp' if client is on a corp network,
   *     'off-corp' if not, 'unknown if request is not successful.
   */
  async getClientCorpStatus_() {
    return fetch(this.UBERPROXY_DEBUG, {
      method: 'GET',
      credentials: 'include',
    }).then((response) => {
      if (response.status === 502) {
        return response.url.endsWith('no') ? 'off-corp' : 'on-corp';
      } else {
        return 'unknown';
      }
    }).catch(() => {
      return 'unknown';
    });
  }

  /**
   * Identifies whether host is a physical workstation or a remote workstation.
   *
   * @param {string} hostname Name of remote host.
   * @return {string} 'cloud' if host is a remote workstation, 'corp' if not.
   */
  getInfraProvider_(hostname) {
    return hostname.endsWith('c.googlers.com') ? 'cloud' : 'corp';
  }

  /**
   * Identifies which client is currently utilizing nassh.
   *
   * @return {string} Client name.
   */
  getSshClient_() {
    const secureShell = 'iodihamcpbpeioajjeobimgagajmlibd';
    const secureShellDev = 'algkcnfjnajfhgimadimbjhmpaeohhln';
    const terminal = 'terminal';

    switch (chrome.runtime.id) {
      case secureShell:
        return 'secureshell';
      case secureShellDev:
        return 'secureshell-dev';
      case terminal:
        return 'terminal';
      default:
        return 'unknown';
    }
  }

  /**
   * Identifies whether the connection recently started.
   *
   * @return {string} 'established' if at least one report has been sent via
   *     go/monapi, 'setup' if not.
   */
  getConnectionPhase_() {
    return this.firstReportIsSent ? 'established' : 'setup';
  }
};

/**
 * Endpoint used to get Cloudtop instances and their details.
 *
 * @const {string}
 */
nassh.goog.GoogMetricsReporter.prototype.CLOUDTOP_API_LIST_INSTANCES =
  'https://cloudtopmanagement-googleapis.corp.google.com/v1/instances:list';

/**
 * API key.
 *
 * @const {string}
 */
 nassh.goog.GoogMetricsReporter.prototype.CLOUDTOP_API_KEY =
  'AIzaSyAKXdFoyDqSPCGlbQiHz1LHrMFDYVZ0TTU';


/**
 * Payload sent with requests to nassh.goog.CLOUDTOP_API_LIST_INSTANCES.
 * Indicates that the instances received in the response should be owned by the
 * current user.
 *
 * @const {string}
 */
nassh.goog.GoogMetricsReporter.prototype.CLOUDTOP_PAYLOAD =
  JSON.stringify({instance_filter: {owner: {myself: true}}});

/**
 * Endpoint used to determine if user is on a Corp network.
 *
 * @const {string}
 */
nassh.goog.GoogMetricsReporter.prototype.UBERPROXY_DEBUG =
  'https://uberproxy-debug.corp.google.com/oncorp';

/**
 * Origin used to get permmision for CLOUDTOP_API_LIST_INSTANCES.
 *
 * @const {string}
 */
nassh.goog.GoogMetricsReporter.prototype.CLOUDTOP_API_ORIGIN =
  'https://cloudtopmanagement-googleapis.corp.google.com/*';

/**
 * Origin used to get permission for UBERPROXY_DEBUG.
 *
 * @const {string}
 */
nassh.goog.GoogMetricsReporter.prototype.UBERPROXY_DEBUG_ORIGIN =
  'https://uberproxy-debug.corp.google.com/*';

/**
 * Text for prompt.
 *
 * @const {string}
 */
nassh.goog.GoogMetricsReporter.prototype.PERMISSIONS_PROMPT =
  'Help improve your SSH experience to your Cloudtop/workstation by sharing'
  + ' latency data with developers. If yes, you will receive a prompt for'
  + ' additional permissions to cloudtopmanagement-googleapis.corp.google.com'
  + ' and uberproxy-debug.corp.google.com';

/**
 * Stores and manages latency data in the form of a distribution.
 * Based on this implementation of a distribution: http://shortn/_apyKoGGwAn.
 */
nassh.goog.Distribution = class {
  constructor() {
    /**
     * Bucket incremented when sample is less than lower bound.
     * It's boundaries are (-inf, 0).
     *
     * @type {number}
     */
    this.underflowBucket = 0;

    /**
     * Bucket incremented when sample is greater than upper bound.
     * It's boundaries are [4379, inf).
     *
     * @type {number}
     */
    this.overflowBucket = 0;

    /**
     * Each index is a bucket (i.e. this.BOUNDARIES[0] is [0, 10)).
     * Values computed here: http://shortn/_OxkhhktSIe.
     *
     * @const {!Array<number>}
     */
    this.BOUNDARIES = [
      0,
      10,
      15,
      23,
      34,
      51,
      76,
      114,
      171,
      256,
      384,
      577,
      865,
      1297,
      1946,
      2919,
    ];

    /**
     * Samples added to this.bucket should be less than this value.
     *
     * @const {number}
     */
    this.UPPER_BOUND = 4379;

    /**
     * Array where this.buckets[i] represents number of samples in bucket i.
     * The number of buckets is 16 and computed here: http://shortn/_OxkhhktSIe.
     *
     * @type {!Array<number>}
     */
    this.buckets = Array(16).fill(0);

    /**
     * Total number of samples in this.underflowBucket, this.overflowBucket, and
     * this.buckets.
     *
     * @type {number}
     */
    this.count = 0;

    /** @type {number} */
    this.mean = 0;

    /** @type {number} */
    this.sumOfSquaredDeviation = 0;

    /**
     * Value of minimum sample.
     *
     * @type {number}
     */
    this.min = Number.MAX_SAFE_INTEGER;

    /**
     * Value of maximum sample.
     *
     * @type {number}
     */
    this.max = Number.MIN_SAFE_INTEGER;
  }

  /**
   * Updates distribution values. Computations based on:
   * http://shortn/_V4NND89Wsr and http://shortn/_EQw6aDMi8T.
   *
   * @param {number} value Value to add to distribution.
   */
  addSample_(value) {
    if (!isFinite(value)) {
      return;
    }

    this.count++;
    const dev = value - this.mean;
    this.mean += dev / this.count;
    this.sumOfSquaredDeviation += dev * (value - this.mean);
    this.max = Math.max(this.max, value);
    this.min = Math.min(this.min, value);
    this.addValueToBucket_(value);
  }

  /**
   * Increments a bucket based on predefined buckets.
   *
   * @param {number} value Value to add to bucket.
   */
  addValueToBucket_(value) {
    if (value < this.BOUNDARIES[0]) {
      this.underflowBucket++;
    } else if (value >= this.UPPER_BOUND) {
      this.overflowBucket++;
    } else {
      this.buckets[this.findInsertionIndex_(value)]++;
    }
  }

  /**
   * Binary search for index at which value would be inserted into array.
   * Assumes value >= this.BOUNDARIES[0] and value < this.UPPER_BOUND, so
   * returned number is always a valid this.buckets index.
   *
   * @param {number} value Value being searched for.
   * @return {number} If array contains value, return its index, else return
   *     low - 1, which is the index of the first element greater than value.
   */
  findInsertionIndex_(value) {
    let low = 0;
    let high = this.BOUNDARIES.length - 1;

    while (low <= high) {
      const mid = Math.floor((low + high) / 2);
      const midValue = this.BOUNDARIES[mid];
      if (midValue === value) {
        return mid;
      } else if (midValue > value) {
        high = mid - 1;
      } else if (midValue < value) {
        low = mid + 1;
      }
    }
    return low - 1;
  }
};
