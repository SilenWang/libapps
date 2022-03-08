// Copyright 2022 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

import {Distribution, GoogMetricsReporter}
    from './nassh_goog_metrics_reporter.js';

/**
 * @fileoverview `GoogMetricsReporter` unit tests.
 */

/*
 * Create a new hterm.Terminal instance for testing.
 *
 * Called before each test case in this suite.
 */
beforeEach(function() {
  this.terminal = new hterm.Terminal();
});

describe('nassh_goog_metrics_reporter_tests.js', () => {
  describe('GoogMetricsReporter.reportLatency', () => {
    let reporter;

    beforeEach(function() {
      reporter = new GoogMetricsReporter(this.terminal.io, '');
      reporter.metadata = {
        start_time_ms: 0,
        host_name: '',
        client_corp_status: '',
        client_os: '',
        connection_phase: '',
        host_zone: '',
        infra_provider: '',
        ssh_client: '',
      };
      reporter.firstReportIsSent = true;
    });

    it('increments underflow bucket for sample less than lower bound', () => {
      // Lower boundary is 10, inclusive.
      reporter.reportLatency(10);
      reporter.reportLatency(-0.1);
      reporter.reportLatency(-1);
      reporter.reportLatency(-100);

      assert.equal(3, reporter.distribution.underflowBucket);
    });

    it('increments overflow bucket for sample greater than upper bound', () => {
      // Upper boundary is 4379, non-inclusive.
      reporter.reportLatency(4378);
      reporter.reportLatency(4379);
      reporter.reportLatency(5000);

      assert.equal(2, reporter.distribution.overflowBucket);
    });

    it('increments bucket array for sample within bounds', () => {
      reporter.reportLatency(9); // out of bounds
      reporter.reportLatency(10); // boundaries[0] = [10, 15)
      reporter.reportLatency(13); // boundaries[0] = [10, 15)
      reporter.reportLatency(114); // boundaries[6] = [114, 171)
      reporter.reportLatency(150); // boundaries[6] = [114, 171)
      reporter.reportLatency(4379); // out of bounds

      assert.equal(2, reporter.distribution.buckets[0]);
      assert.equal(2, reporter.distribution.buckets[6]);
    });

    it('updates count', () => {
      reporter.reportLatency(-1);
      reporter.reportLatency(10);
      reporter.reportLatency(4379);
      reporter.reportLatency(5000);

      assert.equal(4, reporter.distribution.count);
    });

    it('updates mean', () => {
      reporter.reportLatency(10);
      reporter.reportLatency(50);

      assert.equal(30, reporter.distribution.mean);
    });

    it('updates ssd', () => {
      reporter.reportLatency(10);
      reporter.reportLatency(50);

      assert.equal(800, reporter.distribution.sumOfSquaredDeviation);
    });

    it('updates min and max', () => {
      reporter.reportLatency(10);
      reporter.reportLatency(50);

      assert.equal(10, reporter.distribution.min);
      assert.equal(50, reporter.distribution.max);
    });

    it('does not update distribution for non-finite sample', () => {
      reporter.reportLatency(NaN);
      reporter.reportLatency(Number.POSITIVE_INFINITY);
      reporter.reportLatency(Number.NEGATIVE_INFINITY);

      assert.equal(0, reporter.distribution.count);
    });

    it('does not update distribution when metadata is not ready', () => {
      reporter.metadata = null;

      reporter.reportLatency(10);

      assert.equal(0, reporter.distribution.count);
    });
  });

  describe('GoogMetricsReporter.findHostInstanceZone_', () => {
    let reporter;

    beforeEach(function() {
      reporter = new GoogMetricsReporter(this.terminal.io, '');
    });

    it('returns "unknown" when instances array is undefined', () => {
      assert.equal(reporter.findHostInstanceZone_(undefined, 'host'),
          'unknown');
    });

    it('returns "unknown" when instances array is empty', () => {
      assert.equal(reporter.findHostInstanceZone_([], 'host'), 'unknown');
    });

    it('returns "unknown" when matching instance is not found', () => {
      const instances = [{primaryFqdn: 'otherHost'}];

      assert.equal(reporter.findHostInstanceZone_(instances, 'host'),
          'unknown');
    });

    it('returns zone when matching instance is found', () => {
      const instances = [
        {primaryFqdn: 'host', location: {zone: {gceZone: 'zone'}}},
        {primaryFqdn: 'otherHost', location: {zone: {gceZone: 'otherZone'}}},
      ];

      assert.equal(reporter.findHostInstanceZone_(instances, 'host'), 'zone');
    });
  });

  describe('GoogMetricsReporter.sendDistributionOnATimer_', () => {

    it('sets timer id', function() {
      const reporter = new GoogMetricsReporter(this.terminal.io, '');
      assert.isUndefined(reporter.distributionTimerId);

      reporter.sendDistributionOnATimer_();
      assert.isDefined(reporter.distributionTimerId);
    });

    it('throws error if timer already exists', function() {
      const reporter = new GoogMetricsReporter(this.terminal.io, '');
      reporter.distributionTimerId = 100;

      assert.throws(
        () => reporter.sendDistributionOnATimer_(),
        'Attempt to start a timer when one already exists');
    });
  });

  describe('GoogMetricsReporter.buildMetricsPayload_', () => {
    it('sets distribution stats correctly', function() {
      const reporter = new GoogMetricsReporter(this.terminal.io, '');
      // Needed to build payload
      reporter.metadata = {
        host_name: 'host_name',
        ssh_client: 'ssh_client',
        host_zone: 'host_zone',
        connection_phase: 'connection_phase',
        client_os: 'client_os',
        infra_provider: 'infra_provider',
        client_corp_status: 'client_corp_status',
        start_time_ms: 0,
      };

      // Expected
      reporter.distribution.addSample_(0); // underflow bucket
      reporter.distribution.addSample_(10); // bucket 1
      reporter.distribution.addSample_(5000); // overflow bucket

      // Actual
      const payload = reporter.buildMetricsPayload_();
      const metrics_collection = payload['payload']['metrics_collection'];
      const data = metrics_collection['metrics_data_set']['data'];
      const actualDistribution = data['distribution_value'];

      assert.equal(actualDistribution['count'], 3);
      assert.equal(actualDistribution['mean'], 1670);
      assert.equal(actualDistribution['sum_of_squared_deviation'], 16633400);
      assert.equal(actualDistribution['minimum'], 0);
      assert.equal(actualDistribution['maximum'], 5000);
      assert.equal(actualDistribution['bucket_count'][0], 1);
      assert.equal(actualDistribution['bucket_count'][1], 1);
      assert.equal(actualDistribution['bucket_count'][16], 1);

    });
  });

  describe('Distribution.findInsertionIndex', () => {
    let distribution;

    beforeEach(() => {
      distribution = new Distribution();
    });

    it('finds index for value equal to first element', () => {
      assert.equal(0, distribution.findInsertionIndex_(10));
    });

    it('finds index for value equal to last element', () => {
      assert.equal(14, distribution.findInsertionIndex_(2919));
    });

    it('finds index for value equal to middlemost element', () => {
      assert.equal(7, distribution.findInsertionIndex_(171));
    });

    it('finds insertion index for value not equal to a element', () => {
      assert.equal(0, distribution.findInsertionIndex_(11));
      assert.equal(13, distribution.findInsertionIndex_(2918));
      assert.equal(6
          , distribution.findInsertionIndex_(170));
      assert.equal(7, distribution.findInsertionIndex_(172));
    });
  });
});
