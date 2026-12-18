import test from 'node:test';
import assert from 'node:assert/strict';
import { postHref, postApiPath } from '../src/urls.js';

test('new stories use slugs and old stories keep numeric links', () => {
  assert.equal(postHref({ id: 7, slug: 'quiet-morning' }), '/story/quiet-morning');
  assert.equal(postHref({ id: 7, slug: null }), '/post/7');
  assert.equal(postApiPath({ slug: 'quiet-morning' }), '/posts/by-slug/quiet-morning');
  assert.equal(postApiPath({ id: '7' }), '/posts/7');
});
