
# Kokoro

This folder contains script and configuration files used by Kokoro to build the
Chrome Secure Shell App and Extension.

## Dockerfile

We use Docker to containerize the the building of ssh_client (NaCl port of
OpenSSH) because some of its dependencies are unavailable on Kokoro
machines. A docker container allows the necessary packages to be baked in and is
easier to maintain.

Dockerfile contains the steps to build a Docker image. It unfortunately
cannot live in the Kokoro folder due to a Docker requirement that any content
must be located under the same root path as the Dockerfile.

The only command in the Dockerfile is the run the ssh_client build script.


## release.cfg

The Kokoro release configuration file contains a "gfile_resources" key
describing what file to pull into the Kokoro machine before beginning the build
process and a "build_file" key telling Kokoro the build script path.

It additionally also lists which artifacts (matched by regex) Kokoro should
upload to placer after completion of the build script.


## build.sh

The main build script Kokoro will execute.

It contains calls to docker to run the pulled-in Docker image
(originally generated from the Dockerfile), and runs nassh build process
scripts.

