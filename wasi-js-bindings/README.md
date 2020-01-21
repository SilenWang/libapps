# WASI JavaScript Bindings

This project aims to provide a generic framework for [WASM] programs built using
[WASI] and run on the Web platform using JavaScript.
It is meant to be portable across projects and avoids encoding project-specific
logic in its runtime.

While the framework builds off of itself, it is not all-or-nothing.
You're free to use some components if parts of the overall runtime model don't
align with your particular use case.

> Table of Contents
* [Requirements]
* [Framework Overview]
* [Example]
* [API Reference]
* [Contact]

## Requirements

As [WASI] is still under development, we often require current browser runtimes.
No attempt is made to provide backwards compatibility or transpiling.

* [WASI SDK] 8.0
* [ES2020]
* ES6 module support in WebWorkers
  * Chrome 80+

## Framework Overview

* Process:
* Program: 
* SyscallEntry: 
* SyscallHandler: 



## Example

Check out [html/example.html].

## API Reference

SyscallEntry: the symbols exported to the WASM module via imports
SyscallHandler: the implementation of the syscalls
SyscallHandlerStub: skeleton implementation that returns ENOSYS for everything
SyscallHandlerDirect: implementation that sets results directly
	direct -> LocalInline ?
SyscallHandlerLocalSender: implementation that dispatches to worker thread via messages & uses locks internally
SyscallHandlerRemoteReceiver: implementation that receives

Process/BackgroundProcess
Program

## Contact

See the common [libapps HACK.md][../HACK.md] for details.
