// Copyright 2022 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

/**
 * @fileoverview Manages and reports Google session metrics.
 */

/**
 * Host and client metadata.
 *
 * @typedef {{
 *     host_name: string,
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
   * @param {string} hostName Name of remote host.
   */
  constructor(hostName) {
    this.CLOUDTOP_API_LIST_INSTANCES =
      'https://cloudtopmanagement.corp.googleapis.com/v1/instances:list?key=AIzaSyAKXdFoyDqSPCGlbQiHz1LHrMFDYVZ0TTU';
    this.CLOUDTOP_PAYLOAD = {instance_filter: {owner: {myself: true}}};
    this.MON_API_INSERT = 'https://prodxmon-wbl.corp.googleapis.com/v1:insert?key=AIzaSyDolxpAuGd-B4aiNmQVQ9XHeXc1lMEYsTs';
    this.UBERPROXY_DEBUG = 'https://uberproxy-debug.corp.google.com/oncorp';
    this.REPORT_FREQUENCY_MS = 3000;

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
     * True if `this.metadata` has been populated successfully.
     */
    this.metadataIsReady = false;

    this.initClientMetadata_(hostName)
      .then((result) => {
        console.log(this.metadata);
        this.metadataIsReady = result;
      });
  }

  /**
   * Gathers all metadata associated with the host and client.
   * 
   * Appends timestamp to hostName to create a unique identifier for this 
   * connection since it is possible for multiple connections to a remote host 
   * to exist simultaneously.
   *
   * @param {string} hostName Name of the remote host.
   * @return {!Promise<boolean>} True if metadata was fetched successfully.
   */
  async initClientMetadata_(hostName) {
    if (this.getInfraProvider_(host_name) === 'cloud') {
      const host_name = `${hostName}_${Date.now()}`; 
      const host_zone = await this.getHostZone_(hostName);
      const client_corp_status = await this.getClientCorpStatus_();
      const client_os = await this.getClientOS_();
      const infra_provider = this.getInfraProvider_(hostName);
      const ssh_client = this.getSSHClient_();
      const connection_phase = this.getConnectionPhase_();
      this.metadata = {
        host_name,
        host_zone,
        client_corp_status,
        client_os,
        infra_provider,
        ssh_client,
        connection_phase,
      };
      return true;
    } else {
      return false;
    }
    // TODO(eizihirwe): Include corp workstations in metric reports.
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

    if(this.firstReportIsSent) {
      console.log("ADDING SAMPLE REGULARLY");
      this.distribution.addSample_(latency);
    } else { // First report has not been sent. Add sample and send immediately.
      console.log("ADDING FIRST SAMPLE");
      this.distribution.addSample_(latency);
      this.sendDistribution_()
        .then((distributionSent) => {
          console.log(result);
          if (distributionSent) {
            this.firstReportIsSent = true;
            this.metadata.connection_phase = this.getConnectionPhase_();
            this.sendDistributionOnATimer_();
          }
        });
    }
  }

  /**
   * Attach latency value to metadata and send to metric storage.
   *
   * @return {!Promise<boolean>} True if request was successful.
   */
  sendDistribution_() {
    return new Promise((resolve) => {
      const payload = this.buildMetricsPayload();

      const xhr = new XMLHttpRequest();
      xhr.open('POST', this.MON_API_INSERT, true);
      xhr.withCredentials = true;
      xhr.onload = () => {
        resolve(xhr.status === 200);
      }
      xhr.send(JSON.stringify(payload));
    });  
  }

  /**
   * Calls this.sendDistribution_() based on this.REPORT_FREQUENCY_MS.
   */
  sendDistributionOnATimer_() {
    console.log("SINCE FIRST RESPONSE IS SENT, START TIMER");
    setInterval(function() {
      this.sendDistribution_()
    }.bind(this), this.REPORT_FREQUENCY_MS);
  }

  /**
   * Build payload Object to send via go/monapi.
   * 
   * @return {!Object} Object containing info from this.metadata and
   *     this.distribution.
   */
  buildMetricsPayload_() { 
    return { payload : {
        metrics_collection: {
          metrics_data_set: {
            metric_name: '/corp/ssh/relay_latency',
            stream_kind: 'CUMULATIVE',
            value_type: 'DISTRIBUTION',
            description: 'Ack latency measurements from nassh library.',
            data: {
              start_timestamp: {seconds: 0, nanos: 0,}, //var
              end_timestamp: {seconds: 1, nanos: 0,}, // var
              distribution_value: {
                count: this.distribution.count,
                mean: this.distribution.mean,
                sum_of_squared_deviation: this.distribution.sumOfSquaredDeviation,
                minimum: this.distribution.min,
                maximum: distribution.max,
                exponential_buckets: {
                  num_finite_buckets: distribution.buckets.length, // including overflow or?
                  growth_factor: 1.5,
                  scale: 10,
                },
                bucket_count: distribution.buckets.length + 2, // what about overflow and under?
              },
              field: [
                {
                  name: 'ssh_client', 
                  string_value: this.metadata.ssh_client,
                },
                {
                  name: 'host_zone', 
                  string_value: this.metadata.host_zone,
                },
                { 
                    name: 'client_os', 
                    string_value: this.metadata.client_os,
                },
                {
                  name: 'connection_phase', 
                  string_value: this.metadata.connection_phase,
                },
                {
                  name: 'infra_provider',
                  string_value: this.metadata.infra_provider,
                },
                {
                  name: 'client_corp_status', 
                  string_value: this.metadata.client_corp_status,
                },
              ],
            },
          },
          root_labels: [ // based on murdock schema
            {
              key: 'service_name',
              string_value: 'nassh',
            },
            {
              key: 'host_name',
              string_value: this.metadata.host_name,
            },
            {
              key: 'proxy_zone', 
              string_value: 'atl',
            },
        ],
        },
      }};
      return payload;   
  }

  /**
   * Gets GCE zone where host is located.
   *
   * @param {string} hostName Name of remote host.
   * @return {!Promise<string>} GCE zone.
   */
  async getHostZone_(hostName) {
    return new Promise((resolve) => {
      const xhr = new XMLHttpRequest();
      xhr.open('POST', this.CLOUDTOP_API_LIST_INSTANCES, true);
      xhr.withCredentials = true;
      xhr.onload = () => {
        if (xhr.status === 200) {
          const response = JSON.parse(/** @type {string} */(xhr.response));
          const foundInstances = response['instances'];
          resolve(this.findHostInstanceZone_(foundInstances, hostName));
        } else {
          resolve('unknown');
        }
      };
      xhr.send(JSON.stringify(this.CLOUDTOP_PAYLOAD));
    });
  }

  /**
   * Finds the GCE zone of the instance with the given hostName.
   *
   * @param {!Array<!Object>} instances Array of instances assigned to the user.
   * @param {string} hostName Name of remote host.
   * @return {string} GCE zone of the instance, 'unknown' if the instance is not
   *     found.
   */
  findHostInstanceZone_(instances, hostName) {
    if (!instances || instances.length == 0) {
      return 'unknown';
    }
    const hostInstance = instances.filter((instance) => {
      return instance['primaryFqdn'] === hostName;
    });
    if (!hostInstance || hostInstance.length == 0) {
      return 'unknown';
    } else {
      return hostInstance[0]['location']['zone']['gceZone'];
    }
  }

  /**
   * Identifies whether the client is on a Corp network.
   *
   * @return {!Promise<string>} 'on-corp' if client is on a corp network,
   *     'off-corp' if not, 'unknown if request is not successful.
   */
  async getClientCorpStatus_() { // wait for response??, but get metadata async
    return new Promise((resolve) => {
      const xhr = new XMLHttpRequest();
      xhr.open('GET', this.UBERPROXY_DEBUG, true);
      xhr.withCredentials = true;
      xhr.onload = () => {
        if (xhr.status === 502) {
          resolve(xhr.responseURL.endsWith('no') ? 'off-corp' : 'on-corp');
        } else {
          resolve('unknown');
        }
      };
      xhr.send();
    });
  }

  /**
   * Identifies OS the browser is running on.
   *
   * @return {!Promise<string>} OS.
   */
  async getClientOS_() {
    return new Promise((resolve) => {
      chrome.runtime.getPlatformInfo((info) => {
        resolve(info.os);
      });
    });
  }

  /**
   * Identifies whether host is a physical workstation or a remote workstation.
   *
   * @param {string} hostName Name of remote host.
   * @return {string} 'cloud' if host is a remmote workstation, 'corp' if not.
   */
  getInfraProvider_(hostName) {
    return hostName.endsWith('c.googlers.com') ? 'cloud' : 'corp';
  }

  /**
   * Identifies which client is currently utilizing nassh.
   *
   * @return {string} Client name.
   */
  getSSHClient_() {
    const path = document.location.href;
    const secureShell = 'chrome-extension://iodihamcpbpeioajjeobimgagajmlibd';
    const secureShellDev = 'chrome-extension://algkcnfjnajfhgimadimbjhmpaeohhln';
    const terminal = 'chrome-untrusted://terminal';
    const crosh = 'chrome-untrusted://crosh';

    if (path.startsWith(secureShell)) {
      return 'secureshell';
    } else if (path.startsWith(secureShellDev)) {
      return 'secureshell-dev';
    } else if (path.startsWith(terminal)) {
      return 'terminal';
    } else if (path.startsWith(crosh)) {
      return 'crosh';
    } else {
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
