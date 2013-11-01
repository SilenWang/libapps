
# Getting the source

The official copy of this repository is located on chromium.googlesource.com.
Use `git clone https://chromium.googlesource.com/apps/libapps` to create a
local copy.

# Submitting patches

This repository only accepts commits that are submitted through "Gerrit", the
code-review software.

You'll need to do a one-time setup to get things ready.

1. Create an account on https://chromium-review.googlesource.com/.  (You can use
   OAuth for this, no need for yet-another-password.)

2. From the root of your libapps/ repo, run the command:

    $ scp -p -P 29418 gerrit.chromium.org:hooks/commit-msg .git/hooks/

   This will copy a commit-msg hook necessary for Gerrit.  The hook annotates
   your commit messages with Change-Id's.  It's important to leave these intact,
   as it's how commits are mapped to code reviews.

Now you're free to start working.  Create a branch to hold your changes...

    $ git checkout -b hterm_stuff

Then start hacking and commit your changes.  When you're ready to submit, push
with... 
