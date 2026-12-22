# @commercetools/nimbus-icons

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

No changes in this release.

## 3.8.0

No changes in this release.

## 3.7.0

No changes in this release.

## 3.6.0

### Patch Changes

- [#1941](https://github.com/commercetools/nimbus/pull/1941)
  [`7ac47da`](https://github.com/commercetools/nimbus/commit/7ac47dae713ff1fa1402981fe4d5674b33526dcb)
  Thanks [@ByronDWall](https://github.com/ByronDWall)! -
  `@commercetools/nimbus-icons` and `@commercetools/nimbus-tokens` are no longer
  required peer dependencies. Nimbus now bundles the icons and tokens it uses
  internally, so consumers only need to install `@chakra-ui/react` and `react`
  as peers.

  - Consumers who import icons directly from `@commercetools/nimbus-icons` for
    their own UI should keep it as a regular dependency — it continues to work
    independently and now tree-shakes correctly.
  - Consumers who only had `nimbus-icons` and `nimbus-tokens` installed because
    nimbus required them can remove both packages.

  `@commercetools/nimbus-icons`: fixed tree-shaking — bundlers now correctly
  eliminate unused icons instead of including all 2,000+.

## 3.5.1

## 3.5.0

## 3.4.0

## 3.3.0

## 3.2.0

## 3.1.0

### Minor Changes

- [#1498](https://github.com/commercetools/nimbus/pull/1498)
  [`01a0142`](https://github.com/commercetools/nimbus/commit/01a0142e37496c0b37c4ff2394d82e40eace8fba)
  Thanks [@misama-ct](https://github.com/misama-ct)! - Package-shape correctness
  fixes for strict TypeScript and native Node ESM consumers. Bundler-based
  consumers (Vite, Webpack, Next.js) see no change.

  ### `@commercetools/nimbus`
  - `./setup-jsdom-polyfills` now ships type declarations. Consumers using the
    documented `setupFiles: ['@commercetools/nimbus/setup-jsdom-polyfills']`
    config in Jest or Vitest get autocomplete and signature checking.
  - CJS consumers via `require()` (Jest in JSDOM, classic Next.js pages dir)
    receive correctly-typed declarations. Previously the same `.d.ts` was served
    for both ESM and CJS paths, producing subtle type mismatches.
  - Type-checking under `moduleResolution: "nodenext"` or `"node16"` no longer
    fails on internal Nimbus imports.

  ### `@commercetools/nimbus-icons`
  - Now importable from native Node ESM (e.g., Node 22+ with `"type": "module"`,
    certain SSR setups that externalize `node_modules`). Previously the ESM
    build failed at parse time outside a bundler.

## 3.0.0

## 2.10.0

## 2.9.1

## 2.9.0

## 2.8.0

## 2.7.0

## 2.6.0

### Patch Changes

- [#1080](https://github.com/commercetools/nimbus/pull/1080)
  [`b436bf8`](https://github.com/commercetools/nimbus/commit/b436bf80954f6e8913f92f0c67d6e4c1fe93fc07)
  Thanks [@valoriecarli](https://github.com/valoriecarli)! - Fix CheckCircle
  icon to render as filled instead of outline.

## 2.5.0

## 2.4.0

## 2.3.1

## 2.3.0

## 2.2.0

### Minor Changes

- [#733](https://github.com/commercetools/nimbus/pull/733)
  [`04a8510`](https://github.com/commercetools/nimbus/commit/04a8510051585cfa67dcf64e141bccce6749d625)
  Thanks [@valoriecarli](https://github.com/valoriecarli)! - Update minor/patch
  versions of util dependencies

### Patch Changes

- [#612](https://github.com/commercetools/nimbus/pull/612)
  [`f92fb51`](https://github.com/commercetools/nimbus/commit/f92fb515479f0565429f8bbfc0749f2aea5fbc12)
  Thanks [@misama-ct](https://github.com/misama-ct)! - Update
  DateRangePickerField types

## 2.1.0

### Patch Changes

- [#643](https://github.com/commercetools/nimbus/pull/643)
  [`42124ce`](https://github.com/commercetools/nimbus/commit/42124cedaa62526de6a0eac3744486f00f416e66)
  Thanks [@tylermorrisford](https://github.com/tylermorrisford)! - Changes the
  designated changeset github action and includes the PR title in the release
  workflow.

## 2.0.1

## 2.0.0

### Minor Changes

- [#436](https://github.com/commercetools/nimbus/pull/436)
  [`3810148`](https://github.com/commercetools/nimbus/commit/3810148a76d6cf740656c26ca3be057c7952c296)
  Thanks [@jaikamat](https://github.com/jaikamat)! - Create MoneyInput component
  and component custom icon

### Patch Changes

- [#517](https://github.com/commercetools/nimbus/pull/517)
  [`90d6d2a`](https://github.com/commercetools/nimbus/commit/90d6d2af786e697e2f2f6bbbb11c93159105837a)
  Thanks [@dependabot](https://github.com/apps/dependabot)! - Update @types/node
  to v24.7.1 and specify it as a dev dependency in `nimbus-tokens`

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
