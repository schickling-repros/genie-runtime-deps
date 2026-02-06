// This file demonstrates the genie runtime dependency resolution issue.
//
// When this file is executed by genie (or directly by bun), the import below
// triggers a chain of imports that eventually reach:
//   runtime/mod.ts
//   → runtime/package-json/mod.ts
//   → runtime/package-json/context.ts
//   → import { FileSystem, Path } from '@effect/platform'  // FAILS
//
// The @effect/platform import fails because:
// 1. This file imports from the effect-utils megarepo checkout
// 2. The megarepo checkout has no node_modules/
// 3. Bun resolves @effect/platform relative to context.ts's real path
// 4. There's no @effect/platform at ~/.megarepo/.../effect-utils/node_modules/

import { packageJson } from './repos/effect-utils/packages/@overeng/genie/src/runtime/mod.ts'

export default packageJson({
  name: 'test-package',
  version: '1.0.0',
})
