# Genie Runtime Dependencies Issue Reproduction

This repo demonstrates that genie runtime modules cannot have npm dependencies (like `@effect/platform`) because consumers importing via megarepo symlinks cannot resolve them.

## Quick Reproduction

```bash
git clone https://github.com/schickling-repros/genie-runtime-deps
cd genie-runtime-deps
bun build test.genie.ts
```

**Expected:** Build succeeds
**Actual:**
```
error: Could not resolve: "@effect/platform". Maybe you need to "bun install"?
    at /home/.../.megarepo/.../effect-utils/.../context.ts:1:34

error: Could not resolve: "effect". Maybe you need to "bun install"?
    at /home/.../.megarepo/.../effect-utils/.../context.ts:2:24
```

## The Problem

Genie's runtime barrel (`packages/@overeng/genie/src/runtime/mod.ts`) re-exports from `package-json/mod.ts`, which re-exports `buildPackageJsonValidationContext` from `context.ts`. That file has:

```ts
import { FileSystem, Path } from '@effect/platform'
import { Effect } from 'effect'
```

When a `.genie.ts` file imports anything from the runtime barrel:
```ts
import { packageJson } from './repos/effect-utils/packages/@overeng/genie/src/runtime/mod.ts'
```

Bun tries to resolve `@effect/platform` and `effect` relative to the real path of `context.ts` inside the megarepo checkout (`~/.megarepo/.../effect-utils/`). That directory has no `node_modules/`, so resolution fails.

## Root Cause

The genie runtime is designed to be imported as TypeScript source files (not as a bundled package). When those source files have bare specifier imports like `@effect/platform`, those imports need to be resolvable from wherever the source files are located.

In the megarepo setup:
- Consumer repo has `repos/effect-utils` symlink → `~/.megarepo/.../effect-utils/refs/heads/main/`
- That megarepo checkout is a bare git worktree with no `node_modules/`
- Bun resolves imports relative to the real path, not the symlink path

## Constraint

**Genie runtime modules must be dependency-free** - they can only use:
- Built-in Node/Bun APIs
- Relative imports within the runtime
- Type-only imports (these are erased at runtime)

## Files

- `test.genie.ts` - A minimal genie file that imports from the runtime
- `repos/effect-utils` - Symlink to megarepo checkout (you need megarepo installed)

## Setup (to reproduce locally)

If you have megarepo installed with effect-utils:

```bash
ln -sf ~/.megarepo/github.com/overengineeringstudio/effect-utils/refs/heads/main repos/effect-utils
bun build test.genie.ts
```

## Proposed Fix

The `buildPackageJsonValidationContext` function should not be exported from the runtime barrel. It's only used by the genie binary internals (`build/validation.ts`), not by consumer `.genie.ts` files.

Options:
1. **Remove re-export** - Don't re-export `buildPackageJsonValidationContext` from `runtime/package-json/mod.ts`
2. **Move file** - Move `context.ts` out of `runtime/` to `build/` where it's actually used
3. **Separate entry point** - Create `runtime/mod.ts` (dependency-free) and `runtime/internal.ts` (with deps)
