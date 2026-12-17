import { describe, expect, it } from 'vitest';
import { deepClone, deepMerge, getPath, setPath } from '../src/index';

describe('deep merge utilities', () => {
  it('merges nested objects without mutating inputs', () => {
    const base = { a: { x: 1, y: 2 }, list: [1] };
    const merged = deepMerge(base, { a: { y: 3, z: 4 }, list: [9] } as never);
    expect(merged).toEqual({ a: { x: 1, y: 3, z: 4 }, list: [9] });
    expect(base.a.y).toBe(2);
  });

  it('blocks prototype pollution keys', () => {
    const payload = JSON.parse('{"__proto__": {"polluted": true}, "ok": 1}');
    const merged = deepMerge({} as Record<string, unknown>, payload);
    expect(merged).toEqual({ ok: 1 });
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
    expect(() => setPath({}, '__proto__.polluted', true)).toThrow(/blocked/);
  });

  it('clones deeply and walks immutable paths', () => {
    const original = { nested: { value: 1 } };
    const clone = deepClone(original);
    clone.nested.value = 99;
    expect(original.nested.value).toBe(1);
    expect(getPath(original, 'nested.value')).toBe(1);
    const updated = setPath(original, 'nested.value', 5);
    expect(updated.nested.value).toBe(5);
    expect(original.nested.value).toBe(1);
  });
});
