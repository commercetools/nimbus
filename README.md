# Nimbus Design System

![Nimbus Logo](./apps/docs/public/readme_cover.jpg)

> A modern, extensible design system for building consistent, accessible user
> interfaces.

## 📚 Table of Contents

- [Nimbus Design System](#nimbus-design-system)
  - [📚 Table of Contents](#-table-of-contents)
  - [🔍 Overview](#-overview)
  - [🏗️ Repository Structure](#️-repository-structure)
    - [Packages](#packages)
    - [Applications](#applications)
  - [🚀 Getting Started](#-getting-started)
    - [Prerequisites](#prerequisites)
    - [Installation](#installation)
    - [Dependencies \& supply chain security](#dependencies--supply-chain-security)
  - [💻 Development Workflow](#-development-workflow)
    - [Development Mode](#development-mode)
    - [Building the Project](#building-the-project)
      - [Complete Build](#complete-build)
      - [Targeted Builds](#targeted-builds)
    - [Creating New Components](#creating-new-components)
  - [🧪 Testing](#-testing)
    - [Test Types](#test-types)
    - [Running Tests](#running-tests)
    - [Testing Workflow (IMPORTANT)](#testing-workflow-important)
    - [Common Testing Patterns](#common-testing-patterns)
  - [🛠️ Project Management](#️-project-management)
    - [Initialize or Reset](#initialize-or-reset)
    - [Working with Tokens](#working-with-tokens)
  - [🔄 Integration Guide](#-integration-guide)
    - [Testing Local Nimbus Changes in Other Repositories](#testing-local-nimbus-changes-in-other-repositories)
  - [👥 Contributing](#-contributing)
  - [❓ Troubleshooting](#-troubleshooting)

## 🔍 Overview

Nimbus is a comprehensive design system that provides a collection of reusable
components, icons, and design tokens for building consistent user interfaces.
This monorepo contains multiple packages and applications that work together to
provide a cohesive design system experience.

## 🏗️ Repository Structure

### Packages

| Package                         | Description               | Purpose                                                |
| ------------------------------- | ------------------------- | ------------------------------------------------------ |
| **@commercetools/nimbus**       | Core UI component library | Provides React components for building user interfaces |
| **@commercetools/nimbus-icons** | Icon library              | SVG files wrapped as React components                  |
| **tokens**                      | Design tokens             | Color, spacing, typography, and other design variables |
| **color-tokens**                | Brand colors              | Brand-specific color definitions                       |

### Applications

| Application | Description        | Purpose                                                                                          |
| ----------- | ------------------ | ------------------------------------------------------------------------------------------------ |
| **docs**    | Documentation site | Interactive documentation for all Nimbus packages, auto-generated from MDX files in the packages |

## 🚀 Getting Started

### Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js**: v22.14.0+
- **PNPM**: v9.12.3+

### Installation

All commands should be run from the repository root.

1. Clone the repository:

   ```bash
   git clone https://github.com/your-org/nimbus.git
   cd nimbus
   ```

2. Initialize the repository:

   ```bash
   pnpm nimbus:init
   ```

> [!TIP]
>
> After switching branches you may hit phantom TypeScript errors from stale
> caches or orphaned generated i18n files left behind by the other branch. Run
> `pnpm nimbus:clean` for a fast, surgical fix — it clears caches (`.turbo`,
> `.swc`, `*.tsbuildinfo`, …) and orphaned i18n without removing `node_modules`,
> so the tree typechecks again immediately. For a guaranteed clean slate
> (removes `node_modules` + all generated artifacts, then reinstalls and
> rebuilds), run `pnpm nimbus:init`.

> [!IMPORTANT]
>
> **Generated i18n files are not tracked in git.** After cloning or switching
> branches, you must run `pnpm nimbus:init` or `pnpm build` to generate the
> required `*.messages.ts` and `intl/*.ts` files. Without these files,
> TypeScript compilation and Storybook will fail.

### Dependencies & supply chain security

Dependency management in this repository follows the Merchant Center supply
chain security baseline: a pnpm install delay/cooldown (`minimumReleaseAge`),
build-script allowlists, SHA-pinned GitHub Actions, and centralized Renovate
configuration. Before adding, updating, or overriding a dependency — or when a
`minimumReleaseAge` cooldown or `pnpm audit --fix` blocks you — follow the
[Supply Chain Security — Baseline & Override Procedures](https://commercetools.atlassian.net/wiki/spaces/MCF/pages/3580231746/Supply+Chain+Security+-+Baseline+Override+Procedures).

## 💻 Development Workflow

### Development Mode

Start the development environment with the following command:

```bash
pnpm start
```

This will start both the documentation app and Storybook in parallel:

- Documentation app: http://localhost:5173/
- Storybook: http://localhost:6006/

If you prefer to run just one of the applications:

```bash
# Start only the documentation app
pnpm start:docs

# Start only Storybook
pnpm start:storybook
```

### Building the Project

#### Complete Build

Build all packages and applications:

```bash
pnpm build
```

#### Targeted Builds

Build only specific parts of the system:

```bash
# Build only the packages (not the docs application)
pnpm build:packages

# Build only the documentation application
pnpm build:docs

# Build only the design tokens
pnpm build:tokens
```

### Creating New Components

For detailed guidance on creating new components, see the
[Component Guidelines](./docs/component-guidelines.md).

## 🧪 Testing

Nimbus uses Vitest for testing with two distinct test types that serve different
purposes.

### Test Types

#### 1. Storybook Tests (Component Tests)

- **Purpose**: Test component behavior, interactions, and visual states
- **Environment**: Real browser (headless Chromium with Playwright)
- **Use for**: ALL component testing - buttons, forms, dialogs, menus, etc.
- **Location**: `*.stories.tsx` files with `play` functions
- **Speed**: Slower (~seconds per story)

#### 2. Unit Tests

- **Purpose**: Test utility functions and React hooks in isolation
- **Environment**: JSDOM (fast, simulated browser environment)
- **Use for**: Pure functions, custom hooks, validators, formatters
- **Location**: `*.spec.ts` or `*.spec.tsx` files
- **Speed**: Very fast (~milliseconds per test)

### Running Tests

```bash
# Run all tests (unit + Storybook)
pnpm test

# Run only unit tests (fast)
pnpm test:unit

# Run only Storybook tests (slower, browser-based)
pnpm test:storybook

# Run specific test file
pnpm test packages/nimbus/src/components/button/button.stories.tsx

# Run tests with minimal console output
pnpm test --silent

# Run tests in watch mode (unit tests only)
pnpm test:unit --watch

# Run with coverage
pnpm test --coverage
```

### Testing Workflow (IMPORTANT)

> [!IMPORTANT]
>
> **Storybook tests run against the BUILT bundle, not source files.**

#### Why Building is Required

The Storybook configuration operates in two distinct modes:

| Mode            | Command                | Imports From           | Purpose                   |
| --------------- | ---------------------- | ---------------------- | ------------------------- |
| **Development** | `pnpm start:storybook` | Source files (`src/`)  | Live editing with HMR     |
| **Testing**     | `pnpm test:storybook`  | Built bundle (`dist/`) | Test production-like code |

During testing, imports resolve to the built bundle in `packages/nimbus/dist/`.
This ensures:

- Tests validate actual published behavior
- Tests match how consumers use the package
- Tests catch build-related issues

#### Correct Testing Workflow

```bash
# ❌ WRONG - Tests will use stale code
# Make changes to component
pnpm test:storybook  # Tests old code!

# ✅ CORRECT - Build first, then test
# 1. Make changes to component
# 2. Build the package
pnpm build:packages

# 3. Run tests
pnpm test:storybook

# Or combine in one command
pnpm build:packages && pnpm test:storybook
```

#### Detection Logic

The system automatically detects test mode via:

- `configType === 'DEVELOPMENT'` - Set by Vite based on command
- `VITEST_WORKER_ID` - Set automatically by Vitest when running tests
- `VITEST=true` - Manual override for forcing test mode

**Manual Override Example:**

```bash
# Force test mode (use built bundle) even in development
VITEST=true pnpm start:storybook

# Normal development mode (use source files with HMR)
pnpm start:storybook
```

When test mode is detected, Storybook uses the built bundle instead of source
files.

**Developer Visibility:**

Storybook logs which mode is active on startup:

- `[Storybook] Running in DEVELOPMENT (HMR enabled, using source files)` -
  Development mode with live reload
- `[Storybook] Running in PRODUCTION/TEST (using built bundle)` - Testing or
  production mode

This helps confirm whether your changes require a build before testing.

### Common Testing Patterns

```bash
# Quick iteration cycle for component changes
pnpm --filter @commercetools/nimbus build && pnpm test:storybook

# Test specific component
pnpm --filter @commercetools/nimbus build && pnpm test packages/nimbus/src/components/menu/menu.stories.tsx

# Unit tests don't need building (they import source directly)
pnpm test:unit --watch

# Full test suite
pnpm test
```

#### Common Pitfalls

| Issue                                | Solution                                    |
| ------------------------------------ | ------------------------------------------- |
| ❌ Tests pass but changes don't show | Build the package before testing            |
| ❌ Tests fail after working locally  | Ensure `pnpm build` was run                 |
| ❌ Expecting HMR during tests        | Use `pnpm start:storybook` for live preview |
| ✅ Build → Test → Iterate            | This is the correct workflow                |

## 🛠️ Project Management

### Initialize or Reset

To initialize or reset the entire project:

```bash
# Full initialization (reset, install dependencies, build)
pnpm nimbus:init

# Surgical clean: remove caches + orphaned generated i18n, keep node_modules
# (fast fix for phantom cross-branch TypeScript errors; no reinstall needed)
pnpm nimbus:clean

# Full reset: everything nimbus:clean does, plus all generated artifacts, every
# dist/, and node_modules (requires a reinstall + rebuild afterward)
pnpm nimbus:reset
```

### Working with Tokens

Generate design tokens for the system:

```bash
pnpm generate:tokens
```

This command processes the token source files and outputs them in multiple
formats:

- CSS custom properties
- TypeScript definitions
- Component-specific token files

## 🔄 Integration Guide

### Testing Local Nimbus Changes in Other Repositories

To try your local Nimbus changes in another repository (such as Merchant Center)
before you publish them, link your local `@commercetools/nimbus` package into
that repository. These steps are written for pnpm 11.

> [!NOTE]
>
> The usual way to test changes in another repository is a canary release of
> your branch, not local linking. See
> [Publishing a PR canary](./docs/changeset-conventions.md#publishing-a-pr-canary).

1.  **Build Nimbus.** The consumer repository uses the built files in
    `packages/nimbus/dist`, so build before you link. In the root of your Nimbus
    clone, run:

    ```bash
    pnpm build
    ```

    After this first full build, you can rebuild only the Nimbus package, which
    is faster:

    ```bash
    pnpm --filter @commercetools/nimbus build
    ```

    Run `pnpm build` again when you change design tokens, icons or i18n
    messages.

2.  **Link Nimbus into the consumer repository.** In the root of the consumer
    repository, run these two commands. Replace the path with the absolute path
    to the `packages/nimbus` folder of your Nimbus clone:

    ```bash
    pnpm link /absolute/path/to/nimbus/packages/nimbus
    pnpm install
    ```

    - `pnpm link` adds an override for `@commercetools/nimbus` to the consumer's
      `pnpm-workspace.yaml`. `pnpm install` then makes every package in the
      consumer workspace use your local build.
    - The commands change `package.json`, `pnpm-workspace.yaml` and
      `pnpm-lock.yaml` in the consumer repository. These changes contain a path
      on your machine, so do not commit them.
    - To check the link, look at `node_modules/@commercetools/nimbus` in a
      consumer package. It is a link to your `packages/nimbus` folder.

3.  **Import Nimbus as usual.** Import from `@commercetools/nimbus`, the same
    way as with the published package:

    ```typescript
    import { Button, NimbusProvider } from "@commercetools/nimbus";
    ```

4.  **Test your changes.** After each change in Nimbus, rebuild with
    `pnpm --filter @commercetools/nimbus build`. The link points at your
    `packages/nimbus` folder, so the consumer gets the new `dist` files without
    linking again.

5.  **Remove the link when you are finished.** In the root of the consumer
    repository, restore the three changed files and reinstall:

    ```bash
    git checkout -- package.json pnpm-workspace.yaml pnpm-lock.yaml
    pnpm install
    ```

    This also discards any other uncommitted changes in these three files, so
    commit or stash those changes first. `pnpm unlink` alone is not enough: with
    pnpm 11 it leaves the `link:` entry in `package.json` and `pnpm-lock.yaml`.

## 👥 Contributing

We welcome contributions from all team members. To contribute:

1. Create a new branch for your feature or fix
2. Make your changes
3. Write or update tests
4. Update documentation
5. Submit a pull request

Please follow our coding standards and commit message conventions.

## ❓ Troubleshooting

| Problem                                            | Solution                                                                                      |
| -------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| Missing module errors / Storybook won't start      | Generated i18n files are not tracked in git. Run `pnpm build` or `pnpm extract-intl`          |
| Component styles not updating                      | Make sure you've rebuilt the tokens with `pnpm build:tokens`                                  |
| Documentation site not showing latest changes      | Restart the development server with `pnpm start`                                              |
| Phantom TypeScript errors after switching branches | Stale caches or orphaned generated i18n. Run `pnpm nimbus:clean` (fast, keeps `node_modules`) |
| Build errors after pulling latest changes          | Try running `pnpm nimbus:init` to reset, reinstall, and rebuild                               |

For additional help, please contact the Nimbus team or submit an issue in our
repository.
