
lib.PreferenceManagerTests = lib.TestManager.Suite('lib.PreferenceManagerTests');

/**
 * If another window changes a preference to the default it will delete the
 * localStorage entry. Here we mock the deleting of a localStorage entry so we
 * can test the the window correctly return the default value.
 */
lib.PreferenceManagerTests.addTest('Deleting a LocalStorage key should load default value', function(result, cx) {
  var storage = new lib.Storage.Local();
  var preferenceManager = new lib.PreferenceManager(storage);
  var defaultColor = 'red';

  preferenceManager.definePreference('color', defaultColor, function(value) {
    result.assertEQ(value, defaultColor);
    result.pass();
  });

  // Fake current value is 'blue'
  preferenceManager.prefRecords_.color.currentValue = 'blue';

  // Simpulate deleting the key on another browser.
  var event = new Event('storage');
  event.storageArea = window.localStorage;
  event.key = '/color';
  event.oldValue = JSON.stringify('blue');
  event.newValue = null;
  window.dispatchEvent(event);

  result.requestTime(100);
});

