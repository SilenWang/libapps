[TOC]

# Overview

hterm.Terminal unit tests.

# Global





* * *

### preamble() 

Clear out the current document and create a new hterm.Terminal object for
testing.

Called before each test case in this suite.




### postamble() 

Restore any mocked out objects.

Called after each test case in this suite.




### addTest() 

Overridden addTest method.

Every test in this suite needs to wait for the terminal initialization to
complete asynchronously.  Rather than stick a bunch of biolerplate into each
test case, we use this overridden addTest method to add a proxy around the
actual test.





* * *








