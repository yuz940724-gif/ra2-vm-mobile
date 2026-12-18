# RA2 VM Mobile

[Open the launcher](https://yuz940724-gif.github.io/ra2-vm-mobile/) · [简体中文](README.zh-CN.md) · [Source license](LICENSE)

An unofficial mobile landing page and browser runtime based on [RA2 VM](https://github.com/ra2-games/ra2/tree/fc4dd415628216e21e09e80d233ba228692b12dc). This is a runtime distribution. It includes no commercial game, original maps, music or artwork.

## Play

- **Local runtime** opens the file selector in landscape mode. Select the version and supply your own legally held game archive or folder. After starting a compatible installation, select single player, skirmish, a map and a computer opponent. The game provides the opponent. Files are read in the browser and can be reused while the browser retains its site data. Clearing storage, private browsing or switching browsers may require another import.
- **External demo** opens an independent website in a separate tab, with its own terms, storage and availability. There is no transfer of installed data between sites. This project does not embed, mirror or proxy that site's game content.

Static hosting serves the launcher, browser VM and open-source dependencies. It runs no relay server. Compatibility depends on the installation, browser, available storage and device memory. The browser runtime remains experimental.

## Build and check

Use a recent Node.js release, the pnpm version from [package.json](package.json), Git, Python 3, Make, clang, lld and Rust with the `wasm32-unknown-unknown` target. See the [v86 build instructions](scripts/vm/README.md). First build fetches the open-source emulator dependency at its pinned revision.

```sh
pnpm install --frozen-lockfile
pnpm exec playwright install chromium --only-shell
pnpm run check
```

The command builds the runtime, checks third-party materials, stages the site and runs asset-free tests. To build without browser tests use `pnpm run build:site`. Serve the contents of `site/` by HTTPS. On GitHub Pages the `gh-pages` branch contains that output, and `main` contains the source. Keep game installations outside the repository.

For the original UI regression suites, run `pnpm run dev` and in another terminal run `pnpm run test:browser:touch-ui` and `pnpm run test:browser:react-ui`. The mobile check exercises rotation, touch interactions, opening the file chooser, cache isolation and returning to the portal. These checks do not run the commercial software or validate a match on a physical phone.

## Source and licensing

Modified on 2026-12-18 from ra2-games/ra2 revision `fc4dd415628216e21e09e80d233ba228692b12dc`. This distribution adds the portal, a direct local picker route, project-relative icons and Web App Manifest, a scoped service worker and static publishing checks. It includes the corresponding runtime source, a reduced control protocol package, relay library and selected asset-free tests. Upstream game-resource tooling, deployment workflows and screenshots are omitted.

Project code is [GPL version 3 or later](LICENSE). See [contributors](CONTRIBUTORS.md), [third-party notices](public/licenses/index.html) and [7-Zip materials](public/third-party/7z/README.txt). The game and trademarks remain with their respective owners. EA has not endorsed and does not support this product.
