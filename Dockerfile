FROM debian:sid

ENV DEBIAN_FRONTEND noninteractive

ADD ssh_client /

RUN dpkg --add-architecture i386
RUN apt-get update && apt-get install -y --no-install-recommends apt-utils

RUN apt-get --assume-yes install libstdc++6:i386 libglib2.0-0:i386 git make cmake python python-dev wget curl zlib1g-dev

RUN git config --global user.email "secureshelldummyemail@google.com"
RUN git config --global user.name "Secure Shell Dummy Name"

CMD /build.sh
