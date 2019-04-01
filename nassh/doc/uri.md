
  You can create `ssh://` links that will automatically open Secure Shell.
  They take the same form as Direct links above.

  `ssh://user[;fingerprint=<host-key fingerprint>][;-nassh-args=<nassh specific args>][;-nassh-ssh-args=<ssh specific args>]@host[:port][@proxyhost[:proxyport]]`

  At the moment, -nassh-args and -nassh-ssh-args are being parsed but not used.
  Future work [params](crbug.com/217785), ([user](https://crbug.com/609303) &
  [fingerprint](https://crbug.com/706536)) might bring this more into
  compliance.

  This is mostly compliant with the [IANA spec](https://www.iana.org/assignments/uri-schemes/prov/ssh).
