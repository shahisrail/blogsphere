import test from 'node:test';
import assert from 'node:assert/strict';
import { validateGetResponse } from '../src/response.js';

test('story feeds accept arrays and reject malformed payloads', () => {
  assert.deepEqual(validateGetResponse('/posts/popular', []), []);
  assert.deepEqual(validateGetResponse('/posts/12/related', []), []);
  assert.throws(() => validateGetResponse('/posts', { data: [] }), /invalid data/);
  assert.throws(() => validateGetResponse('/posts/12/related', null), /invalid data/);
});

test('paged feeds require a data array and integer total', () => {
  const page = { data: [], total: 0 };
  assert.equal(validateGetResponse('/posts?page=1', page), page);
  assert.throws(() => validateGetResponse('/posts?page=1', []), /invalid pagination/);
  assert.throws(() => validateGetResponse('/posts?page=1', { data: [], total: '0' }), /invalid pagination/);
});

test('author profile includes a user and post list', () => {
  assert.deepEqual(validateGetResponse('/authors/2', { user: { id: 2 }, posts: [] }).posts, []);
  assert.throws(() => validateGetResponse('/authors/2', { user: { id: 2 } }), /invalid author/);
});
