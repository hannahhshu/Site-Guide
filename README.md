# Site Guide

A static, four-tab site directory. The included records and aerial illustrations are fictional.

## Build and preview

Run `node build.mjs` from the repository root, then serve `dist/` at the root of a static HTTP server. Open the server's home page to view the directory.

Update `sites.json` to customize the records. Each site has a route slug, a street address and locality, a status, and a list of facts under `key`. The build reads the aerial assets from `dist/assets/`.

The generated sample images are bundled. To regenerate them on Windows with PowerShell, run `node generate-maps.mjs | .\render-maps.ps1`.
