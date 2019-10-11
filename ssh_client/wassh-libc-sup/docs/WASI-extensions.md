# WASSH WASI Extensions

The [WASI Core API] has a lot of good stuff, but not enough for us.
These are the various extensions we've made.

Note: The symbols are using `wassh_experimental` for imports.
We'll change this to `wassh` once things are working.

[TOC]

## Network Syscalls

### __wassh_sock_create

`__wasi_errno_t sock_create(__wasi_fd_t* sock, int domain, int type);`

* `sock` (output): Pointer to handle for newly created socket.
* `domain`: The communication domain:
  * `AF_INET`: IPv4
  * `AF_INET6`: IPv6
  * `AF_UNIX`: UNIX socket
* `type`: Communication type.
  * `SOCK_STREAM`: TCP
  * `SOCK_DGRAM`: UDP

If the socket is created successfully, `sock` will be updated with the new file
descriptor, and `ESUCCESS` will be returned.

Any other return value is an error.

### __wassh_sock_connect

`__wasi_errno_t sock_connect(__wasi_fd_t sock, int domain, const uint8_t* addr, uint16_t port);`

* `sock`: The existing open socket to connect.
* `domain`: The communication domain:
  * `AF_INET`: IPv4
  * `AF_INET6`: IPv6
  * `AF_UNIX`: UNIX socket
* `addr`: Pointer to a domain-specific address buffer.
  * `AF_INET`: A 32-bit IPv4 address (in network/big endian)
  * `AF_INET6`: A 128-bit IPv6 address (in network/big endian)
  * `AF_UNIX`: The socket name (`port` will indicate max buffer size)
* `port`: The port to connect to.

If the connection is successful, `ESUCCESS` will be returned.

Any other return value is an error.

## Signal Handling

NB: This is racy wrt signal mask processing.

The WASM runtime manages signal handlers internally.
A single array is exported for the WASI side to look up & call into.
It contains 64 entries of type `sa_sigaction`. //sighandler_t`.

BSD-like semantics are used rather than SystemV.
Namely:
* The signal handler is *not* reset to `SIG_DFL`.
* Additional signalers are *blocked* (not reentrant & not queued).

If additional information or flags are desired, the WASM runtime should set up
its own trampoline to handle things before calling into the registered handler.

### __wassh_signal_handlers

The array of signal handlers.


[WASI Core API]: https://github.com/CraneStation/wasmtime/blob/master/docs/WASI-api.md
