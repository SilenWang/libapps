# Hacking

[TOC]

# Source Layout

* [js/]: The majority of relevant code for this project.

## JavaScript Source Layout

* fd table
* pseudo paths
  null random stdin stdout stderr tty

* wasi/: WASI API constants.
* fs/: Filesystem management.
* syscall/:

SyscallEntry: the symbols exported to the WASM module via imports
SyscallHandler: the implementation of the syscalls
SyscallHandlerStub: skeleton implementation that returns ENOSYS for everything
SyscallHandlerDirect: implementation that sets results directly
	direct -> LocalInline ?
SyscallHandlerLocalSender: implementation that dispatches to worker thread via messages & uses locks internally
SyscallHandlerRemoteReceiver: implementation that receives

Process/BackgroundProcess
Program
