# Creates a Docker image containing necessary dependencies of ssh_client and a
# command to run the ssh_client build script.

# Usage from libapps folder: "docker build -t secure-shell .".
# More documentation at libapps/kokoro/README.md.

FROM debian:sid

ENV DEBIAN_FRONTEND noninteractive

# Copy ssh_client directory contents into the container at /.
ADD ssh_client /

# Install needed packages for ssh_client/build.sh.
RUN dpkg --add-architecture i386
RUN apt-get update && apt-get install -y --no-install-recommends apt-utils

RUN apt-get --assume-yes install \
    libstdc++6:i386 libglib2.0-0:i386 git make cmake \
    python python-dev wget curl zlib1g-dev


# Set git config to dummy values for webports patch to work.
RUN git config --global user.email "secureshelldummyemail@google.com"
RUN git config --global user.name "Secure Shell Dummy Name"

# Run ssh_client/build.sh.
CMD /build.sh
