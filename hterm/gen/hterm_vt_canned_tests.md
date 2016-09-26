[TOC]

# Overview

VT canned data test suite.

This suite plays back pre-recorded VT sessions.  The recorded data is
expected to define checkpoints where we should stop and compare the current
terminal screen to expected results.

See ../test_data/vttest-01.log for an example of a recorded session that
includes the required checkpoints.

The ../bin/vtscope.py script can be used to replay canned data to one
or more terminals at the same time.  It understands how to ignore the header
information contained in the pre-recorded sessions.

Pre-recorded sessions look like this...

# Global





* * *

### preamble() 

Clear out the current document and create a new hterm.Terminal object for
testing.

Called before each test case in this suite.




### postamble() 

Ensure that blink is off after the test so we don't have runaway timeouts.

Called after each test case in this suite.




### addTest(fileName) 

Overridden addTest method.

This takes only a filename, and constructs a test function that will load
the specified canned data and test it out.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| fileName | `string` | | The path to the file containing the canned data
    to test. |



### loadCannedData(result, fileName, callback) 

Load canned data using XMLHttpRequest.

If the data fails to load the test case will fail.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| result | `TestManager.Result` | | The result object associated with this
    test. |
| fileName | `string` | | The path to the file containing the canned data
    load. |
| callback | `function` | | The function to call when the data has been
    loaded. |



### testCannedData(result, data) 

Test a can of data.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| result | `TestManager.Result` | | The result object associated with this
    test. |
| data | `string` | | The canned data, including header. |




* * *








