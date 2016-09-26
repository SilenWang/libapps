[TOC]


# Global





* * *

### PubSub() 

Utility class used to add publish/subscribe/unsubscribe functionality to
an existing object.




### addBehavior(obj) 

Add publish, subscribe, and unsubscribe methods to an existing object.

No other properties of the object are touched, so there is no need to
worry about clashing private properties.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| obj | `Object` | | The object to add this behavior to. |



### subscribe(subject, callback) 

Subscribe to be notified of messages about a subject.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| subject | `string` | | The subject to subscribe to. |
| callback | `function` | | The function to invoke for notifications. |



### unsubscribe(subject, callback) 

Unsubscribe from a subject.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| subject | `string` | | The subject to unsubscribe from. |
| callback | `function` | | A callback previously registered via
    subscribe(). |



### publish(subject, e, opt_lastCallback) 

Publish a message about a subject.

Subscribers (and the optional final callback) are invoked asynchronously.
This method will return before anyone is actually notified.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| subject | `string` | | The subject to publish about. |
| e | `Object` | | An arbitrary object associated with this notification. |
| opt_lastCallback | `function` | | An optional function to call after
    all subscribers have been notified. |




* * *








