[TOC]

# Overview

VT test suite.

This is more of an integration test suite for the VT and Terminal classes,
as each test typically sends strings into the VT parser and then reads
the terminal to verify that everyone did the right thing.

# Global





* * *

### preamble() 

Clear out the current document and create a new hterm.Terminal object for
testing.

Called before each test case in this suite.




### postamble() 

Ensure that blink is off after the test so we don't have runaway timeouts.

Called after each test case in this suite.




### addTest() 

Overridden addTest method.

Every test in this suite needs to wait for the terminal initialization to
complete asynchronously.  Rather than stick a bunch of biolerplate into each
test case, we use this overridden addTest method to add a proxy around the
actual test.





* * *








