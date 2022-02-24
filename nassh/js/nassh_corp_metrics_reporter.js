// Copyright 2020 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

/**
 * @fileoverview Reports Corp session metrics.
 */

/**
 * Reports Corp session metrics.
 * @param {!string} hostName Current client's name.
 * @constructor
 * 
 */
nassh.CorpMetricsReporter = function(hostName) { 
  /**
   * Contains metadata to attach to each report sent via go/monapi.
   * @type {nassh.CorpMetricsReporter.Metadata} 
   */
  this.metadata = {}; 

  /**
   * @type {nassh.CorpMetricsReporter.Distribution}
   */
  this.distribution = new nassh.CorpMetricsReporter.Distribution;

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
      console.log("VERGVR");

      console.log(this.metadata);

      this.metadataIsReady = true;
      console.log(this.metadataIsReady);
    }); 
  
};

/** 
 * Host and client metadata.
 * @typedef {{
 *     ssh_client: string|undefined,
 *     host_zone: string,
 *     connection_phase: string,
 *     client_os: string,
 *     infra_provider: string,
 *     client_corp_status: string
 * }} */
nassh.CorpMetricsReporter.Metadata;

nassh.CorpMetricsReporter.prototype.getSSHClient_ = function() {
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
 * Uberproxy-debug
 * @returns 
 */
nassh.CorpMetricsReporter.prototype.getClientCorpStatus_ = function() { // ***
  // const xhr = new XMLHttpRequest();
  // xhr.open('GET', 'https://uberproxy-debug.corp.google.com/oncorp', true);
  // xhr.withCredentials = true;  // creds are needed to get past up, but this making cors fail
  // xhr.send();

  // xhr.onreadystatechange = function() {
  //   console.log(this.readyState);
  //   console.log(xhr.getAllResponseHeaders());
  // }
  return 'off-corp';
}

nassh.CorpMetricsReporter.prototype.CLOUDTOP_LIST_INSTANCES = 
  'https://qa-cloudtopmanagement.corp.googleapis.com/v1/instances:list?key=AIzaSyAKXdFoyDqSPCGlbQiHz1LHrMFDYVZ0TTU';
nassh.CorpMetricsReporter.prototype.CLOUDTOP_PAYLOAD = { 
  instance_filter: {
    owner: { myself: true },
}};

nassh.CorpMetricsReporter.prototype.getHostZone_ = function(fqdn) { //*****
  const xhr = new XMLHttpRequest();
  // xhr.open('POST', nassh.CorpMetricsReporter.prototype.CLOUDTOP_LIST_INSTANCES, true);
  // // xhr.withCredentials = true;  // creds are needed to get past up, but this making cors fail
  // xhr.send(JSON.stringify(this.CLOUDTOP_PAYLOAD));
  // await new Promise(r => setTimeout(r, 2000));
  return 'us-east1-a';
}

/**
 * 
 * @param {string} hostName 
 */
nassh.CorpMetricsReporter.prototype.getInfraProvider_ = function(hostName) {
  return hostName.endsWith('c.googlers.com') ? 'cloud' : 'corp';
}

/**
 * Adds value to distribution, and sends distribution to Monarch every 30s.
 * @param {number} latency Value to add to distribution.
 * @returns {!Promise}
 */
nassh.CorpMetricsReporter.prototype.reportLatency = function(latency) {
  console.log(latency);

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

nassh.CorpMetricsReporter.prototype.sendDistributionOnATimer_ = function() {
  console.log("SINCE FIRST RESPONSE IS SENT, START TIMER");
  setInterval(function() {
    this.sendDistribution_()
     .then((result) => {
       console.log(result);
     }) 
  }.bind(this), 30000);
}

nassh.CorpMetricsReporter.prototype.MON_API_WITH_KEY = 'https://prodxmon-wbl.corp.googleapis.com/v1:insert?key=AIzaSyDolxpAuGd-B4aiNmQVQ9XHeXc1lMEYsTs'; // restrict to chrome extension?

/**
 * 
 * @param {nassh.CorpMetricsReporter.Metadata} metadata 
 * @param {nassh.CorpMetricsReporter.Distribution} distribution 
 * @returns 
 */
nassh.CorpMetricsReporter.prototype.buildMetricsPayload_ = function(metadata, distribution) { 

    const payload  = { payload : {
        metrics_collection: {
          metrics_data_set: {
            metric_name: '/corp/ssh/relay_latency',
            stream_kind: 'CUMULATIVE',
            value_type: 'DISTRIBUTION',
            description: 'Latency of SSH connections in Secure Shell.',
            data: {
              start_timestamp: {seconds: 0, nanos: 0,}, //var
              end_timestamp: {seconds: 1, nanos: 0,}, // var
              distribution_value: {
                count: distribution.count, // var
                mean: distribution.mean, // var
                sum_of_squared_deviation: distribution.sumOfSquaredDeviation, //var
                minimum: distribution.getMin(), // var
                maximum: distribution.getMax(), // var
                exponential_buckets: {
                  num_finite_buckets: distribution.buckets.length,
                  growth_factor: 1.5, // constant
                  scale: 10 // constant
                },
                bucket_count: distribution.buckets, // what about overflow and under?
              },
              field: [
                {
                  name: 'ssh_client', 
                  string_value: metadata.ssh_client,
                },
                {
                  name: 'host_zone', 
                  string_value: metadata.host_zone,
                },
                { 
                    name: 'client_os', 
                    string_value: metadata.client_os,
                },
                {
                  name: 'connection_phase', 
                  string_value: metadata.connection_phase,
                },
                {
                  name: 'infra_provider',
                  string_value: metadata.infra_provider,
                },
                {
                  name: 'client_corp_status', 
                  string_value: metadata.client_corp_status,
                },
              ],
            },
          },
          root_labels: [ // based on murdock schema
        //   {
        //     key: 'acquisition_name',
        //     string_value: '', // set by backend
        //   },
          {
            key: 'service_name',
            string_value: 'secureshell',
          },
          {
            key: 'host_name',
            string_value: '', //hostname_date.now()
          },
          // {
          //   key: 'corp_site',
          //   string_value: '', // set by backend?
          // },
          // {
          //   key: 'proxy_environment', // set by backend?
          //   string_value: '',
          // },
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
 * Attach latency value to metadata and send to metric storage.
 *
 * @param {number} latency latency value.
 */
nassh.CorpMetricsReporter.prototype.sendDistribution_ = function(latency) { 
  // construct payload with this.clientMetadata and latency
  const payload = this.buildMetricsPayload(this.metadata, this.distribution);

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

nassh.CorpMetricsReporter.prototype.initClientMetadata_ = function(hostName) { // name as setter 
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
 * Stores and manages latency data in the form of a distribution.
 * Based on this implementation of a distribution: http://shortn/_apyKoGGwAn.
 */
nassh.CorpMetricsReporter.Distribution = class {

  constructor() {
    this.sumOfSquaredDeviation = 0;
    this.underflowBucket; // [-inf, 0)
    this.overflowBucket; // [4379, inf) 
    // based on http://shortn/_OxkhhktSIe
    // each index is a bucket (ie boundaries[0] is [0, 10)). 
    this.boundaries = [0, 10, 15, 23, 34, 51, 76, 114, 171, 256, 384, 577, 865, 1297,1946, 2919];
    this.buckets = Array(16).fill(0); 
    // Number of samples in distribution.
    this.count = 0;
    this.mean = 0;
    this.min;
    this.max;
 
  }

  /**
   * Increments buckets and updates all the other values as well.
   * See: monitoring/streamz/internal/distribution.cc for detaills.
   * @param {number} value Value to add to distribution.
   */
  addSample_(value) {
    if(!isFinite(value)) return; // catch error

    // increment count
    this.count++;
    //increment mean and ssd
    const dev = value - this.mean;
    this.mean += dev / this.count;
    this.sumOfSquaredDeviation += dev * (value - this.mean);
    //increment buckets
    this.bucket_(value);

  }

  /**
  * Finds which bucket to increment based on predefined boundaries.
  * @param {number} value Value to bucket.
  * @return 0-based index to increment bucket array.
  */
  bucket_(value) {
    if(value < this.boundaries[0]) {
      this.underflowBucket++;
    } else if(value >= this.boundaries[this.boundaries.length]) {
      this.overflowBucket++;
    } else {
      const x = this.binarySearch_(this.boundaries, value);
      if(x >= 0) { // value is equal to one of upper boundaries
        this.buckets[x]++;
      } else { // x = (-insertion point) - 1 , insertion point should be 1 - 16
        this.buckets(-x - 2); // might be useless
      }
    }
  }

  /**
   * Index at which value would be inserted into array.
   * @param {Array<number>} array Sorted array of numbers.
   * @param {number} value Value being searched for.
   * @returns If array contains `value`, returns its index, else returns low, 
   *   which is the index of the first element greater than `value`.
   */
  binarySearch_(array, value) {
    let low = 0;
    let high = array.length - 1;

    while(low <= high) {
      let mid = Math.floor((low + high) / 2);
      let midValue = array[mid];
      if(midValue === value) { // found
        return mid;
      } else if(midValue > value) { //go left
        high = mid - 1;
      } else if(midValue < value) {
        low = mid + 1;
      }
    }
    return low;
  }

  /**
   * 
   */
}
