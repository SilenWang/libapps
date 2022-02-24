// Copyright 2022 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

/**
 * @fileoverview Manages and reports Google session metrics.
 */

 /** 
  * Host and client metadata.
  * @typedef {{
  *     ssh_client: string,
  *     host_zone: string,
  *     connection_phase: string,
  *     client_os: string,
  *     infra_provider: string,
  *     client_corp_status: string
  * }} 
  * */
 nassh.goog.GoogMetricsReporter.Metadata;

/**
 * Reports Google session metrics.
 */
nassh.goog.GoogMetricsReporter = class { 
  constructor() {
    this.CLOUDTOP_LIST_INSTANCES = 
      'https://qa-cloudtopmanagement.corp.googleapis.com/v1/instances:list?key=AIzaSyAKXdFoyDqSPCGlbQiHz1LHrMFDYVZ0TTU';
    this.CLOUDTOP_PAYLOAD = { 
      instance_filter: {
        owner: { myself: true },
    }};
    this.MON_API_WITH_KEY = 'https://prodxmon-wbl.corp.googleapis.com/v1:insert?key=AIzaSyDolxpAuGd-B4aiNmQVQ9XHeXc1lMEYsTs'; // restrict to chrome extension?

   

    /**
     * Contains metadata to attach to each report sent via go/monapi.
     * @type {nassh.goog.GoogReporter.Metadata} 
     */
    this.metadata = {}; 

    /**
     * @type {nassh.goog.GoogMetricsReporter.Distribution}
     */
    this.distribution = new nassh.goog.GoogMetricsReporter.Distribution;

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
        console.log(result);
        console.log("metadata");

        console.log(this.metadata);

        this.metadataIsReady = true;
        console.log(this.metadataIsReady);
      }); 
  }

  initClientMetadata_(hostName) { // name as setter 
    this.metadata.host_zone = this.getHostZone_(hostName);
    this.metadata.infra_provider = this.getInfraProvider_(hostName);
    this.metadata.ssh_client = this.getSSHClient_();
    this.metadata.client_corp_status = this.getClientCorpStatus_();
    this.metadata.connection_phase = 'setup';
    
    chrome.runtime.getPlatformInfo(function(info) {
      this.metadata.client_os = info.os;
    }.bind(this));

    
    return new Promise((resolve) => {
      resolve("FINISHED!");
    });
  }

  /**
   * Adds value to distribution, and sends distribution to Monarch every 30s.
   * @param {number} latency Value to add to distribution.
   * @returns {!Promise}
   */
  reportLatency(latency) {
    if(!this.metadataIsReady) return;

    if(this.firstReportIsSent) {
      
      console.log("ADDING SAMPLE REGULARLY");
      this.distribution.addSample_(latency);
    } else { // firstreport is not send, add sample and send immediately
      console.log("ADDING FIRST SAMPLE");

      this.distribution.addSample_(latency);
      this.sendDistribution_()
        .then((result) => {
          console.log(result);
          this.firstReportIsSent = true;
          this.metadata.connection_phase = 'established';
          this.sendDistributionOnATimer_();
        });
    }
  }

  /**
   * Attach latency value to metadata and send to metric storage.
   *
   * @param {number} latency latency value.
   */
  sendDistribution_(latency) { 
    // construct payload with this.clientMetadata and latency
    // const payload = this.buildMetricsPayload(this.metadata, latency);

    // API CALL TO MON
    // request(MON_API_URL, payload);
    const xhr = new XMLHttpRequest();
    xhr.open('POST', this.MON_API_WITH_KEY, true);
    xhr.send();
    return new Promise((resolve) => {
      console.log("THIS IS XML");
      console.log(this);
      console.log(this.firstReportIsSent);

      if(this.firstReportIsSent) {
        resolve("REQUEST SENT!");
      } else {
        resolve("FIRST REQUEST SENT");
      }
    });
  }

  sendDistributionOnATimer_() {
    console.log("SINCE FIRST RESPONSE IS SENT, START TIMER");
    setInterval(function() {
      this.sendDistribution_()
      .then((result) => {
        console.log(result);
      }) 
    }.bind(this), 30000);
  }

  getHostZone_(fqdn) { //*****
    const xhr = new XMLHttpRequest();
    // xhr.open('POST', nassh.CorpMetricsReporter.prototype.CLOUDTOP_LIST_INSTANCES, true);
    // // xhr.withCredentials = true;  // creds are needed to get past up, but this making cors fail
    // xhr.send(JSON.stringify(this.CLOUDTOP_PAYLOAD));
    // await new Promise(r => setTimeout(r, 2000));
    return 'us-east1-a';
  }

  /**
   * Uberproxy-debug
   * @returns 
   */
   getClientCorpStatus_() { // ***
    const xhr = new XMLHttpRequest();
    xhr.open('GET', 'https://uberproxy-debug.corp.google.com/oncorp', true);
    xhr.withCredentials = true;
    xhr.send();

    xhr.onreadystatechange = function() {
      console.log(this.readyState);
      console.log(xhr.getAllResponseHeaders());
    }
    return 'off-corp';
  }
  
  getSSHClient_() {
    const path = document.location.href;
    const stableId = "chrome-extension://iodihamcpbpeioajjeobimgagajmlibd";
    const devId = "chrome-extension://algkcnfjnajfhgimadimbjhmpaeohhln";
    if (path.includes("chrome-untrusted://terminal")) {
      return 'terminal';
    } else if (path.includes(stableId) || path.includes(devId)) {
      return 'secureshell';
    } else {
      return 'unknown-nassh';
    }
  }

  /**
   * 
   * @param {string} hostName 
   */
  getInfraProvider_(hostName) {
    return hostName.endsWith('c.googlers.com') ? 'cloud' : 'corp';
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
