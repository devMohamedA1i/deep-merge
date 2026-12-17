function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (value === null || typeof value !== 'object') return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

const BLOCKED_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export function deepClone<T>(value: T): T {
  if (Array.isArray(value)) return value.map((v) => deepClone(v)) as T;
  if (isPlainObject(value)) {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) {
      if (BLOCKED_KEYS.has(k)) continue;
      out[k] = deepClone(v);
    }
    return out as T;
  }
  return value;
}

export function deepMerge<T extends Record<string, unknown>>(target: T, ...sources: Array<Partial<T>>): T {
  const out = deepClone(target);
  for (const source of sources) {
    mergeInto(out as Record<string, unknown>, source);
  }
  return out;
}

function mergeInto(target: Record<string, unknown>, source: unknown): void {
  if (!isPlainObject(source)) return;
  for (const [key, value] of Object.entries(source)) {
    if (BLOCKED_KEYS.has(key)) continue;
    const existing = target[key];
    if (isPlainObject(value) && isPlainObject(existing)) {
      mergeInto(existing, value);
    } else if (Array.isArray(value)) {
      target[key] = deepClone(value);
    } else if (isPlainObject(value)) {
      target[key] = deepClone(value);
    } else {
      target[key] = value;
    }
  }
}

export function getPath(obj: unknown, path: string): unknown {
  if (!path) return obj;
  let current: unknown = obj;
  for (const segment of path.split('.')) {
    if (current === null || typeof current !== 'object') return undefined;
    current = (current as Record<string, unknown>)[segment];
  }
  return current;
}

export function setPath<T extends Record<string, unknown>>(obj: T, path: string, value: unknown): T {
  const out = deepClone(obj);
  const segments = path.split('.').filter(Boolean);
  let current: Record<string, unknown> = out;
  for (const segment of segments.slice(0, -1)) {
    if (BLOCKED_KEYS.has(segment)) throw new Error(`blocked path segment: ${segment}`);
    if (!isPlainObject(current[segment])) current[segment] = {};
    current = current[segment] as Record<string, unknown>;
  }
  const last = segments[segments.length - 1];
  if (last !== undefined) {
    if (BLOCKED_KEYS.has(last)) throw new Error(`blocked path segment: ${last}`);
    current[last] = value;
  }
  return out;
}
