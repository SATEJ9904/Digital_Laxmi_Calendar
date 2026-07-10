// mupdf ships as an ESM-only package ("type": "module"), while this backend is
// CommonJS throughout. Dynamic import() works from CJS and returns a promise, so
// this lazily loads and caches the module instead of converting the whole app to ESM.
let mupdfPromise = null;

function loadMupdf() {
  if (!mupdfPromise) {
    mupdfPromise = import('mupdf');
  }
  return mupdfPromise;
}

module.exports = loadMupdf;
