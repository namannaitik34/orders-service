import assert from 'node:assert/strict';
import { test } from 'node:test';
import { paginate } from '../../src/paging.ts';

test('paginate clamps size 0 to 1', () => {
  assert.deepEqual(paginate(['a', 'b', 'c'], 1, 0), {
    items: ['a'],
    page: 1,
    size: 1,
    totalPages: 3,
    pageNumbers: [1, 2, 3],
  });
});

test('paginate clamps a negative size to 1', () => {
  assert.deepEqual(paginate(['a', 'b', 'c'], 1, -5), {
    items: ['a'],
    page: 1,
    size: 1,
    totalPages: 3,
    pageNumbers: [1, 2, 3],
  });
});

test('paginate returns no pages for an empty list with size 0', () => {
  assert.deepEqual(paginate([], 1, 0), {
    items: [],
    page: 1,
    size: 1,
    totalPages: 0,
    pageNumbers: [],
  });
});
