# sdk-deep-merge

Prototype-pollution-safe deep clone, deep merge, and immutable path get/set utilities. Written in TypeScript for TypeScript SDK primitives, auth, telemetry, and developer tooling, it runs locally and is fully testable offline with Vitest.

## Problem

Naive recursive merges copy `__proto__` payloads into every object. This kit blocks dangerous keys, clones before merging, and sets paths immutably.

## Quickstart

1. Install:

```bash
npm install
```

2. Use it:

```ts
import { deepMerge } from './src/index';
const merged = deepMerge(base, overrides);
```

3. Run checks:

```bash
npm run lint && npm test && npm run build
```

## Architecture

Plain objects merge recursively; arrays/scalars replace. `__proto__`/`constructor`/`prototype` keys are skipped on merge/clone and rejected on `setPath`, which clones before writing.

## Usage

```ts
import { getPath } from './src/index';
getPath(config, 'server.port');
```

## License

Apache-2.0. See [LICENSE](LICENSE).
