import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import * as path from 'path';
import { platform } from 'os';
import { existsSync } from 'node:fs';
import { dirname, join, parse } from 'node:path';
import { fileURLToPath } from 'node:url';

import { isHiddenFile } from '../../lib/index.js';

// This is phun...
const rootDir = (() => {
  let dir = dirname(fileURLToPath(import.meta.url));
  const startDir = dir;
  const { root } = parse(dir);

  while (true) {
    if (existsSync(join(dir, 'package.json'))) {
      return dir;
    }
    if (dir === root) {
      throw new Error(`Could not find package.json starting from ${startDir}`);
    }
    dir = dirname(dir);
  }
})();

describe('Hidden Folder tests', () => {
  const isWin = platform() === 'win32';

  test('Is .git folder hidden?', () => {
    assert.equal(isHiddenFile(path.join(rootDir, '.git')), true);
  });

  test('Is src folder hidden?', () => {
    assert.equal(isHiddenFile(path.join(rootDir, 'src')), false);
    assert.equal(isHiddenFile(path.join(rootDir, 'src', '__tests__')), false);
  });

  test('A bunch more intersting tests than just those two', () => {
    assert.equal(isHiddenFile('.'), false);
    assert.equal(isHiddenFile('..'), false);
    if (isWin) {
      // On Windows, this checks actual file attributes
      process.chdir('src/__tests__');
    } else {
      // For *nix platforms, check for root directory stuff
      assert.equal(isHiddenFile('/.'), false);
      assert.equal(isHiddenFile('/..'), false);
      assert.equal(isHiddenFile('/.c'), true);
      assert.equal(isHiddenFile('/..d'), true);
      assert.equal(isHiddenFile('/a.c'), false);
      assert.equal(isHiddenFile('/a..c'), false);
      assert.equal(isHiddenFile('/.a.c'), true);
      assert.equal(isHiddenFile('/.a..c'), true);
    }
    assert.equal(isHiddenFile('.a'), !isWin);
    assert.equal(isHiddenFile('..b'), !isWin);
    assert.equal(isHiddenFile('a.'), false);
    assert.equal(isHiddenFile('b.a'), false);
    assert.equal(isHiddenFile('.a.'), !isWin);
    assert.equal(isHiddenFile('.b.a'), !isWin);
    assert.equal(isHiddenFile('./a.'), false);
    assert.equal(isHiddenFile('../b.a'), false);
    assert.equal(isHiddenFile('..a/a.c'), false);
    assert.equal(isHiddenFile('.b/a..c'), false);
  });
});
