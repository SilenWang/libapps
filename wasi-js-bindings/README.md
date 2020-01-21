# WASI JavaScript Bindings

This project aims to provide a generic framework for [WASM] programs built using
[WASI] and run on the Web platform using JavaScript.
It is meant to be portable across projects and avoids encoding project-specific
logic in its runtime.

While the framework builds off of itself, it is not all-or-nothing.
You're free to use some components if parts of the overall runtime model don't
align with your particular use case.

> Table of Contents
> * [Background]
> * [Requirements]
> * [Framework Overview]
> * [Examples]
> * [API Reference]
> * [Contact]

[Background]: #background
[Requirements]: #requirements
[Framework Overview]: #framework-overview
[Examples]: #examples
[API Reference]: #api-reference
[Contact]: #contact

## Background

[Wassh] is the project for building OpenSSH for [WASM] & [WASI].
As part of the development, we found that the [WASI] project lacked any real
JS binding support.
There is [generated emscripten code](https://wasi.dev/polyfill/polyfill.js),
but that was built once a while ago, and hasn’t been updated since.
Which means wassh will need to develop its own JS runtime.

As we fleshed things out, we recognized that a lot of the framework is not
specific to wassh and could be reused by other WASM applications that want to
run on the web.
The market here is probably not significant (compared to e.g. [emscripten]),
but it’s also probably not nothing, and we already need to do the majority of
the work regardless.
Most notably, the fact that [WASM]/[WASI] require all syscalls be handled
synchronously while the JS world (and many of its APIs) can only be satisfied
asynchronously.

Writing JS support code is basically writing an OS.
The [WASM] code uses the [WASI C library] which makes syscalls to the JS world,
and the JS world manages all the standard OS state (open files, etc...) while
servicing the syscall requests.

## Requirements

As [WASI] is still under development, we often require current browser runtimes.
No attempt is made to provide backwards compatibility or transpiling.

* [WASI SDK] 8.0
* [ES2020]
* [Module workers](https://web.dev/module-workers/)
  * Chrome 80+
* Non-blocking message behavior between main thread & web workers

## Framework Overview

These framework APIs are generally the ones we expect people to use.
There are some more utility/internal APIs available if desired;
see the [API Reference] for more details.

*   Process: Encapsulation of Programs & SyscallEntry's & SyscallHandlers.
    *   Foreground: Programs that run synchronously in the current thread.
        All syscall handlers must be synchronous as well.
    *   Background: Programs that run in dedicated background web workers.
        Syscall handlers may be synchronous or asynchronous.
*   Program: Encapsulation for the WASM instantiation & execution.
*   SyscallEntry: The initial entry point from the WASM world into JS.
    Takes care of reading/writing content to the WASM side and handing off
    to syscall handlers to implement things (using normal JS APIs).
    *   WasiUnstable: Implementtion of the [WASI API].
*   SyscallHandler: The code that handles syscall requests using JS APIs.
    Does not speak to the WASM side at all -- everything is via standard JS.
    *   DirectWasiUnstable: Handlers [WASI API] calls directly when possible
        (i.e. there is a general web platform implementation).
    *   ProxyWasiUnstable: Dispatches [WASI API] calls via message passing and
        shared memory to a different thread so calls may be implemented
        asynchronously; does not provide any implementtions itself.
*   Worker: Framework for implementing background web worker as
    Process.Background expects.
    **Name bikeshedding TBD**
*   WASI: Constants that match the [WASI C library].

The SyscallHandler API is really how you bind your JS world to the WASM world.
It is responsible for actually handling the syscalls via whatever unique state
or paradigms used in your JS application.

For simple programs, it is expected that people will use Process.Foreground and
SyscallEntry.WasiUnstable and SyscallHandler.DirectWasiUnstable APIs unmodified,
perhaps with their own additional SyscallHandler class for things
DirectWasiUnstable does not support.

For complicated programs, it is expected that people will use Process.Background
SyscallEntry.WasiUnstable and SyscallHandler.ProxyWasiUnstable and
SyscallHandler.DirectWasiUnstable APIs unmodified, and provide their own Worker
and SyscallHandler implementations to round things out.

## Examples

Check out [html/example.html].

## API Reference

*Replace with generated docs?*

*   WasiView: [DataView] class with extensions for [WASI C library] structures.
*   SyscallLock: Utility class for managing shared memory/IPC between
    SyscallHandler.ProxyWasiUnstable and your syscall handler in another thread.
    Takes care of locking, passing return/error codes, and serializing objects.

## Contact

See the common [libapps HACK.md](../HACK.md) for details.


[DataView]: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/DataView
[emscripten]: https://emscripten.org/
[ES2020]: https://tc39.es/ecma262/
[WASI]: https://wasi.dev/
[WASI API]: https://github.com/WebAssembly/WASI/blob/master/phases/snapshot/docs.md
[WASI C library]: https://github.com/WebAssembly/wasi-libc
[WASI SDK]: https://github.com/WebAssembly/wasi-sdk
[WASM]: https://webassembly.org/
