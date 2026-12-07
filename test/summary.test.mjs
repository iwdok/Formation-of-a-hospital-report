import test from 'node:test';
import assert from 'node:assert/strict';
import { recordsFromSummary } from '../src/Stores/roverStore/summary.mjs';
import { roverstore } from '../src/Stores/roverStore/roverStore.mjs';

const empty = () => Array.from({ length: 8 }, () => Array(12).fill(0));

test('aggregation preserves counts, days, gender and categories', () => {
  const table = empty();
  table[3][0] = '3';
  table[3][1] = '10';
  table[3][2] = '2';
  table[3][11] = '1';
  const records = recordsFromSummary(table);
  assert.deepEqual(records, [
    { type: 2, gender: 1, age: 0, value: 3 },
    { type: 2, gender: 1, age: 0, value: 3 },
    { type: 2, gender: 1, age: 9, value: 4 },
  ]);
  const store = roverstore();
  store.data = records;
  store.updateFullTable();
  assert.deepEqual(store.table[3], table[3].map(Number));
});

test('rejects mismatched counts, days with no cases, unsafe numbers and oversized imports', () => {
  for (const [cases, days, age] of [[3, 5, 2], [0, 5, 0], [1, '-1', 1], [1, '1.2', 1], [1, '', 1], [100_001, 100_001, 100_001]]) {
    const table = empty();
    table[0][0] = cases;
    table[0][1] = days;
    table[0][2] = age;
    assert.throws(() => recordsFromSummary(table));
  }
  assert.deepEqual(recordsFromSummary(empty()), []);
});

test('legacy persisted records remain readable, and a failed write preserves the report', () => {
  const existing = [{ gender: 0, type: 0, age: 1, value: '5' }];
  const raw = JSON.stringify(existing);
  const oldWindow = globalThis.window;
  globalThis.window = { localStorage: {
    getItem: (key) => key === 'data' ? raw : null,
    setItem: () => { throw new Error('quota'); },
  } };
  try {
    const store = roverstore();
    store.takeFromLocalStorage();
    store.updateFullTable();
    assert.equal(store.table[0][1], 5);
    assert.throws(() => store.replaceData([]), /quota/);
    assert.deepEqual(store.data, existing);
    assert.equal(store.table[0][1], 5);
  } finally {
    globalThis.window = oldWindow;
  }
});
