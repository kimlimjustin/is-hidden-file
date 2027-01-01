# is-hidden-file

[Latest Version on NPM here](https://www.npmjs.com/package/@freik/is-hidden-file)

Check if a file/folder is hidden on Windows, MacOS, and Linux/Unix platforms.

> Forked from
> [kimlimjustin/is-hidden-file](https://github.com/kimlimjustin/is-hidden-file)
> to the Foreign File Interface in both Node and Bun, instead of requiring a 
> C++ build toolchain on Windows, along with other fixes (like an obvious memory leak)

_**Release Note**_

I went back and revisited this recently, removing the CommonJS module from the
package, and while I was at it, switched to use Node and Bun's build in support
for invoking a DLL directly from within Javascipt, which allowed the eradication of C++ toolchain requirement. As an added bonus, this will not slow down your `npm install`s at all!

- On \*nix: Check file name starts with `.`.
- On Windows: Check if the file is hidden using native code.

## Installation

- npm: `npm i is-hidden-file`

## Usage

It's packaged as only ESM, now, because the whole ecosystem has finally gotten
to a place where I don't care about CJS anymore.

### Node js with or without typescript

```ts
import { isHiddenFile } from 'is-hidden-file';

console.log(isHiddenFile('.git')); // true
console.log(isHiddenFile('README.md')); // false
```

## License

MIT, cuz that's what the original was licensed with. At this point, I think it's
all effectively "rewritten" but whatever. I don't care what you do with it.