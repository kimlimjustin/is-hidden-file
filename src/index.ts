/**
 * Check whether a file/folder is hidden on the system
 * original author Justin Maximillian Kimlim <kimlimjustin@gmail.com>
 * I fixed more than a couple bugs, so there's not much left of the original.
 * @author Kevin Frei <kevinfrei@hotmail.com>
 * @license MIT
 * @param {string} path - file/folder absolute path
 * @returns {boolean} Result
 */

import { createRequire } from 'node:module';

export function isHiddenFile(path: string): boolean {
  if (process.platform === 'win32') {
    try {
      return isHidden(path);
    } catch (e) {
      // Fallback to the unix/macos version, if we can't load the native binary
    }
  }
  // Regex's are awful, and unmaintainable, and with a passable JIT, not
  // at all faster than just running this very simple code

  // If there's no '/' it returns -1, so we start at 0 :)
  const ofs: number = path.lastIndexOf('/') + 1;
  // If we have no basename, or if the first character isn't a dot,
  // it's not hidden
  if (path.length <= ofs + 1 || path[ofs] !== '.') {
    return false;
  }
  // We're starting with a '.' so we just need to check for dirs
  return path.length > ofs + 2 || path[ofs + 1] !== '.';
}

const re_quire = createRequire(import.meta.url);
const INVALID_FILE_ATTRIBUTES = 0xffffffff;

function toWideZ(str: string): Buffer<ArrayBuffer> {
  const buf = Buffer.alloc((str.length + 1) * 2);
  buf.write(str, 'utf16le');
  return buf;
}

let cachedGetter: ((filePath: string) => null | number) | undefined;

function getGetter() {
  if (cachedGetter) return cachedGetter;

  if (process.versions.bun) {
    try {
      const { dlopen, FFIType, ptr } = re_quire('bun:ffi');
      const kernel32 = dlopen('kernel32.dll', {
        GetFileAttributesW: { args: [FFIType.ptr], returns: FFIType.u32 },
      });
      cachedGetter = (filePath: string): null | number => {
        const wide = toWideZ(filePath);
        const attrs: number = kernel32.symbols.GetFileAttributesW(ptr(wide));
        return attrs === INVALID_FILE_ATTRIBUTES ? null : attrs;
      };
      return cachedGetter;
    } catch {
      // Fall through to Koffi if bun:ffi is unavailable on this target/build
    }
  }

  const koffi = re_quire('koffi');
  const kernel32 = koffi.load('kernel32.dll');
  const GetFileAttributesW = kernel32.func(
    'uint32 __stdcall GetFileAttributesW(const char16_t *lpFileName)',
  );
  cachedGetter = (filePath) => {
    const attrs = GetFileAttributesW(filePath);
    return attrs === INVALID_FILE_ATTRIBUTES ? null : attrs;
  };
  return cachedGetter;
}

function getFileAttributes(filePath: string): null | number {
  if (process.platform !== 'win32') return null;
  return getGetter()(filePath);
}

function isHidden(filePath: string): boolean {
  const flags = getFileAttributes(filePath);
  return flags !== null && (flags & 2) === 2;
}
