// Copyright 2022 The Chromium OS Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

/**
 * @fileoverview Core FS code and related utility logic.
 */

import {createFs} from './nassh_deps.rollup.js';

/**
 * Request the persistent HTML5 filesystem for this extension.
 *
 * This will also create the /.ssh/ directory if it does not exits.
 *
 * TODO: moved to 'nassh_fs.js' once all callers migrate to ES6 modules.
 *
 * @return {!Promise<!FileSystem>} The root filesystem handle.
 */
export function getDomFileSystem() {
  const requestFS = window.requestFileSystem || window.webkitRequestFileSystem;

  return new Promise((resolve, reject) => {
    function onFileSystem(fileSystem) {
      // We create /.ssh/identity/ subdir for storing keys.  We need a dedicated
      // subdir for users to import files to avoid collisions with standard ssh
      // config files.
      lib.fs.getOrCreateDirectory(fileSystem.root, '/.ssh/identity')
        .then(() => resolve(fileSystem))
        .catch(reject);
    }

    requestFS(window.PERSISTENT,
              16 * 1024 * 1024,
              onFileSystem,
              (e) => {
                console.error(`Error initializing filesystem: ${e}`);
                reject(e);
              });
  });
}

export async function getFileSystem() {
  return createFs({objectStoreName: 'nassh-rootfs'});
}

/**
 * Migrate files from the old DOM FS to the new indexddb-fs.
 *
 * We should only have files under /.ssh.  Don't bother migrating anything else.
 *
 * @param {!FileSystem} fileSystem The old DOM file system to import from.
 * @param {!Object} fs The new indexddb-fs filesystem to export to.
 * @return {!Promise<void>} Returns on completion.
 */
export async function migrateFilesystemFromDomToIndexddb(
    domfs = undefined, fs = undefined) {
  const migrateFile = async (file) => {
    const data = await lib.fs.readFile(domfs.root, file);
    return fs.writeFile(file, data);
  };

  const migrateDir = async (basedir) => {
    console.log(`fs: Migrating ${basedir} from DOM to indexddb-fs`);
    await fs.createDirectory(basedir);

    const paths = await lib.fs.readDirectory(domfs.root, basedir);
    for (const path of paths) {
      if (path.isFile) {
        await migrateFile(path.fullPath);
      } else {
        await migrateDir(path.fullPath);
      }
    }
  };

  if (!fs) {
    fs = await getFileSystem();
  }
  if (!domfs) {
    domfs = await getDomFileSystem();
  }

  // If we already migrated, don't do it again.
  if (!fs.isDirectory('/.ssh')) {
    return migrateDir('/.ssh');
  }
}

/**
 * Manually sync indexdbd-fs state to DOM filesystem.
 *
 * Keep this until the NaCl plugin is removed.  JS & WASM only uses indexddb-fs,
 * but NaCl reads the DOM filesystem directly.
 */
export async function syncFilesystemFromIndexddbToDom(
    fs = undefined, domfs = undefined) {
  const syncFile = async (file) => {
    const data = await fs.readFile(file);
    return lib.fs.overwriteFile(domfs.root, file, data);
  };

  const syncDir = async (basedir) => {
    console.log(`fs: Migrating ${basedir} from indexddb-fs to DOM`);
    return fs.readDirectory(basedir).then(async (entries) => {
      for (const file of entries.files) {
        await syncFile(`${basedir}/${file.name}`);
      }
      for (const dir of entries.directories) {
        await syncDir(`${basedir}/${dir.name}`);
      }
    });
  };

  if (!fs) {
    fs = await getFileSystem();
  }
  if (!domfs) {
    domfs = await getDomFileSystem();
  }
  return syncDir('/.ssh');
}

/**
 * Sync a little DOM state to indexdbd-fs.
 *
 * Keep this until the NaCl plugin is removed.  JS & WASM only uses indexddb-fs,
 * but NaCl wries the DOM filesystem directly.
 */
export async function syncFilesystemFromDomToIndexddb(
    domfs = undefined, fs = undefined) {
  if (!fs) {
    fs = await getFileSystem();
  }
  if (!domfs) {
    domfs = await getDomFileSystem();
  }

  // NaCl doesn't seem to write to that much.
  const file = '/.ssh/known_hosts';
  const data = await lib.fs.readFile(domfs.root, file);
  return fs.writeFile(file, data);
}

/**
 * Import identity files to the file system.
 *
 * @param {!FileSystem} fileSystem The file system to import the files.
 * @param {!FileList} files The identity files.
 * @return {!Promise<void>}
 */
export async function importIdentityFiles(fileSystem, files) {
  for (let i = 0; i < files.length; ++i) {
    const file = files[i];

    // Skip pub key halves as we don't need/use them.
    // Except ssh has a naming convention for certificate files.
    if (file.name.endsWith('.pub') && !file.name.endsWith('-cert.pub')) {
      continue;
    }

    const targetPath = `/.ssh/identity/${file.name}`;
    const blob = new Blob([file], {type: 'text/plain'});
    const contents = await blob.arrayBuffer();
    await fileSystem.writeFile(targetPath, contents);
  }
}

/**
 * Get the names of identity files in the file system, which are suitable for
 * passing to ssh's -i option.
 *
 * @param {!FileSystem} fileSystem The file system to get the identity files.
 * @return {!Promise<!Array<string>>} The names of identity files.
 */
export async function getIdentityFileNames(fileSystem) {
  const identityDir = '/.ssh/identity';
  // Make sure the directory exists.  This makes reading empty dirs easier.
  await fileSystem.createDirectory(identityDir);
  return fileSystem.readDirectory(identityDir).then((entries) => {
    return entries.files.filter((entry) => {
      return entry.type === 'file' && !entry.name.endsWith('-cert.pub');
    }).map((entry) => entry.name);
  });
}

/**
 * Delete identity files.
 *
 * @param {!FileSystem} fileSystem The file system to delete the identity files.
 * @param {string} identityName The name (not path) of the identity file.
 * @return {!Promise<void>}
 */
export async function deleteIdentityFiles(fileSystem, identityName) {
  [
    `/.ssh/identity/${identityName}`,
    `/.ssh/identity/${identityName}.pub`,
    `/.ssh/identity/${identityName}-cert.pub`,
  ].forEach(async (file) => {
    // We swallow the rejection because we try to delete paths that are
    // often not there (e.g. missing .pub file).
    try {
      await fileSystem.removeFile(file);
    } catch(e) {}
  });
}
