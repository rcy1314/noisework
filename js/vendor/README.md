# Waline client

- Package: `@waline/client@3.16.3`
- Source: https://unpkg.com/@waline/client@3.16.3/dist/waline.js
- SHA-256: `4190c3c0e4e46cba583ac8107b139e9e3aae8d1816783721b245b5c36e050337`
- License: MIT; see `waline-LICENSE`.

The unmodified, self-contained ES module is loaded by `../comments.js`
when the comments section approaches the viewport. This avoids making
initial rendering depend on an external CDN.

When upgrading, use a new versioned filename, preserve the upstream
license, update the import and cache header, and verify comment loading,
empty results, unavailable-server retries, and draft preservation.
