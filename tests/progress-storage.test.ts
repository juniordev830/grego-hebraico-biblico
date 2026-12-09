import assert from 'node:assert/strict';
import test from 'node:test';
import { persistIfUnchanged } from '../src/storage.ts';

test('grava do estado esperado e preserva uma revisão mais nova', () => {
  const saved = new Map<string, string>();
  let writes = 0;
  const storage = {
    getItem: (key: string) => saved.get(key) ?? null,
    setItem: (key: string, value: string) => { writes++; saved.set(key, value); },
  };
  assert.equal(persistIfUnchanged(storage, 'ficticio', null, 'A'), true);
  assert.equal(persistIfUnchanged(storage, 'ficticio', 'A', 'A'), true);
  assert.equal(persistIfUnchanged(storage, 'ficticio', null, 'A'), false);
  assert.equal(persistIfUnchanged(storage, 'ficticio', null, 'B'), false);
  assert.equal(saved.get('ficticio'), 'A');
  assert.equal(persistIfUnchanged(storage, 'ficticio', 'A', 'B'), true);
  saved.delete('ficticio');
  assert.equal(persistIfUnchanged(storage, 'ficticio', 'B', 'C'), false);
  assert.equal(saved.has('ficticio'), false);
  assert.equal(writes, 2);
});
