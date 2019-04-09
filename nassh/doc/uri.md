# URI ssh:// links

You can create `ssh://` links that will automatically open Secure Shell.

`ssh://user[;option=value]@host[:port][@proxyhost[:proxyport]]`

Multiple option=value pairs are supported as long as they are delimited by
semi-colons.

## Supported Options

### Fingerprint

Fingerprint used to identify a client

Format: ;fingerprint=<fingerprint value>

### Secure Shell arguments

Secure Shell specific arguments

Format: ;-nassh-args=<parameters>

### SSH arguments

SSH specific arguments

Format: ;-nassh-ssh-args=<parameters>

## Options not being used
At the moment, options are being parsed but not used while stablishing the ssh
connection.

Future work [params](crbug.com/217785), ([user](https://crbug.com/609303) &
[fingerprint](https://crbug.com/706536)) might bring this more into
compliance.

This is mostly compliant with the [IANA spec](https://www.iana.org/assignments/uri-schemes/prov/ssh)
and the [Uniform Resource Identifier for Secure Shell](https://tools.ietf.org/html/draft-ietf-secsh-scp-sftp-ssh-uri-04).


