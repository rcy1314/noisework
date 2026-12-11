# Waline client

- Package: `@waline/client@3.16.3`
- Source: https://unpkg.com/@waline/client@3.16.3/dist/waline.js
- SHA-256: `4190c3c0e4e46cba583ac8107b139e9e3aae8d1816783721b245b5c36e050337`
- License: MIT; see `waline-LICENSE`.

The unmodified, self-contained ES module is imported by `../waline-init.js`
for both homepages, without a scroll trigger. If the local download stalls,
the loader also tries the same pinned version from unpkg; only the first
successful module initializes the comment form.

When upgrading, use a new versioned filename, preserve the upstream
license, update the import and cache header, and verify comment loading,
empty results, unavailable-server retries, and draft preservation.
