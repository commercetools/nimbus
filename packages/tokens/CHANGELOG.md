# @commercetools/nimbus-tokens

## 3.10.2

### Patch Changes

- [#2272](https://github.com/commercetools/nimbus/pull/2272)
  [`cd8c67c`](https://github.com/commercetools/nimbus/commit/cd8c67c2406136ae900260c02995f6605a7e4d62)
  Thanks [@ByronDWall](https://github.com/ByronDWall)! - Include the MIT LICENSE
  file in published packages.

## 3.10.1

No changes in this release.

## 3.10.0

No changes in this release.

## 3.9.0

### Patch Changes

- [#2126](https://github.com/commercetools/nimbus/pull/2126)
  [`086ba0a`](https://github.com/commercetools/nimbus/commit/086ba0afd85472e4bdde9edee460472e91e11af0)
  Thanks [@misama-ct](https://github.com/misama-ct)! - TypeScript types for
  `@commercetools/nimbus-tokens` now resolve for ESM imports under `node16`,
  `nodenext` and `bundler` module resolution. Previously these setups reported
  that no declaration file was found.

  Tools that read the `main` field instead of `exports` (for example Jest 27 and
  older) can now load the package. Before, the file `main` pointed to was
  missing from the published package.

## 3.8.0

No changes in this release.

## 3.7.0

No changes in this release.

## 3.6.0

No changes in this release.

## 3.5.1

## 3.5.0

### Minor Changes

- [#1860](https://github.com/commercetools/nimbus/pull/1860)
  [`76a3193`](https://github.com/commercetools/nimbus/commit/76a3193d4e9f3aa1d8358f356ff253ba8444af71)
  Thanks [@ByronDWall](https://github.com/ByronDWall)! - `DataTable`: sticky
  columns now display scroll shadows at their edges when the table content is
  horizontally scrollable. Shadows appear on the left-side sticky columns when
  scrolled away from the start, and on the right-side pin column when scrolled
  away from the end. New `right` and `left` shadow design tokens are available
  for directional shadow effects.

- [#1911](https://github.com/commercetools/nimbus/pull/1911)
  [`36d6b15`](https://github.com/commercetools/nimbus/commit/36d6b15ed995635263624a430b70523425097392)
  Thanks [@ByronDWall](https://github.com/ByronDWall)! -
  `@commercetools/nimbus`: Fixed the `postinstall` type-generation hook, which
  previously crashed (`process is not defined`) instead of generating theme
  typings. It now targets a new, lightweight `@commercetools/nimbus/theme` entry
  point instead of the full package bundle. If type generation didn't run
  automatically, the manual command from the installation guide has changed to:

  ```bash
  npx @chakra-ui/cli typegen node_modules/@commercetools/nimbus/dist/theme.es.js
  ```

  Also fixed `require("@commercetools/nimbus")` and
  `require("@commercetools/nimbus/<component>")` (the CommonJS build), which
  threw `MODULE_NOT_FOUND`. CommonJS consumers can now `require` the package and
  its component subpaths correctly.

  `@commercetools/nimbus-tokens`: Fixed
  `require("@commercetools/nimbus-tokens")` (the CommonJS build), which threw
  `MODULE_NOT_FOUND`. CommonJS consumers can now `require` the package
  correctly.

## 3.4.0

## 3.3.0

## 3.2.0

## 3.1.0

## 3.0.0

## 2.10.0

### Patch Changes

- [#1251](https://github.com/commercetools/nimbus/pull/1251)
  [`bcf7f7f`](https://github.com/commercetools/nimbus/commit/bcf7f7f8403a5bd6b7b8fe969838cf5edcc6b7ff)
  Thanks [@ByronDWall](https://github.com/ByronDWall)! - Tokens: The shadow
  tokens now include an explicit 0 for the spread radius (e.g. 0 1px 4px 0
  hsla(...) instead of 0 1px 4px hsla(...)).

## 2.9.1

## 2.9.0

## 2.8.0

### Patch Changes

- [#1192](https://github.com/commercetools/nimbus/pull/1192)
  [`a09983d`](https://github.com/commercetools/nimbus/commit/a09983d93ea4c0918d451b1dae9f826d5d75aea9)
  Thanks [@dependabot](https://github.com/apps/dependabot)! - Fix
  style-dictionary v5 compatibility: migrate aspectRatio, letterSpacing, and
  animation tokens to DTCG `$value` format, and scope brace-expansion override
  to unblock minimatch@10

## 2.7.0

## 2.6.0

## 2.5.0

## 2.4.0

## 2.3.1

## 2.3.0

## 2.2.0

### Minor Changes

- [#732](https://github.com/commercetools/nimbus/pull/732)
  [`f9d25d6`](https://github.com/commercetools/nimbus/commit/f9d25d63692b0854aca6a6633f3674274a4e1d09)
  Thanks [@valoriecarli](https://github.com/valoriecarli)! - Update minor
  versions of tooling dependencies

## 2.1.0

### Patch Changes

- [#643](https://github.com/commercetools/nimbus/pull/643)
  [`42124ce`](https://github.com/commercetools/nimbus/commit/42124cedaa62526de6a0eac3744486f00f416e66)
  Thanks [@tylermorrisford](https://github.com/tylermorrisford)! - Changes the
  designated changeset github action and includes the PR title in the release
  workflow.

## 2.0.1

## 2.0.0

## 1.0.1

### Patch Changes

- [#314](https://github.com/commercetools/nimbus/pull/314)
  [`7819b65`](https://github.com/commercetools/nimbus/commit/7819b65a9f6259e87f572feb80b87a1b72c0d425)
  Thanks [@jaikamat](https://github.com/jaikamat)! - Testing

- [#312](https://github.com/commercetools/nimbus/pull/312)
  [`f3ad4b0`](https://github.com/commercetools/nimbus/commit/f3ad4b03a6ef8f6b148a00656498c7fb84d724c3)
  Thanks [@jaikamat](https://github.com/jaikamat)! - Testing versioning

- [#313](https://github.com/commercetools/nimbus/pull/313)
  [`6377be1`](https://github.com/commercetools/nimbus/commit/6377be12ca25c9df6aec37d6bd676f8a740ddfb9)
  Thanks [@jaikamat](https://github.com/jaikamat)! - Testing

- [#312](https://github.com/commercetools/nimbus/pull/312)
  [`f3ad4b0`](https://github.com/commercetools/nimbus/commit/f3ad4b03a6ef8f6b148a00656498c7fb84d724c3)
  Thanks [@jaikamat](https://github.com/jaikamat)! - Testing versioning

## 1.0.0

### Patch Changes

- [#314](https://github.com/commercetools/nimbus/pull/314)
  [`7819b65`](https://github.com/commercetools/nimbus/commit/7819b65a9f6259e87f572feb80b87a1b72c0d425)
  Thanks [@jaikamat](https://github.com/jaikamat)! - Testing

- [#312](https://github.com/commercetools/nimbus/pull/312)
  [`f3ad4b0`](https://github.com/commercetools/nimbus/commit/f3ad4b03a6ef8f6b148a00656498c7fb84d724c3)
  Thanks [@jaikamat](https://github.com/jaikamat)! - Testing versioning

- [#313](https://github.com/commercetools/nimbus/pull/313)
  [`6377be1`](https://github.com/commercetools/nimbus/commit/6377be12ca25c9df6aec37d6bd676f8a740ddfb9)
  Thanks [@jaikamat](https://github.com/jaikamat)! - Testing

- [#312](https://github.com/commercetools/nimbus/pull/312)
  [`f3ad4b0`](https://github.com/commercetools/nimbus/commit/f3ad4b03a6ef8f6b148a00656498c7fb84d724c3)
  Thanks [@jaikamat](https://github.com/jaikamat)! - Testing versioning
