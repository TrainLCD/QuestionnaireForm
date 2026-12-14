import test from 'node:test';
import assert from 'node:assert/strict';
import worker from './worker.js';

const origin = 'https://form.example';
const id = crypto.randomUUID();
function request(body, headers = {}) {
  return new Request(origin + '/api/feedback', {
    method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json', ...headers }, body
  });
}
const env = { LIMITER: { limit: async () => ({ success: true }) } };
for (const [name, body, expected] of [
  ['invalid JSON', '{', 400],
  ['blank', JSON.stringify({ id, description: '　 ' }), 422],
  ['character cap', JSON.stringify({ id, description: 'a'.repeat(4001) }), 422],
  ['byte cap', 'x'.repeat(32769), 413],
  ['attachment', JSON.stringify({ id, description: 'x', image: 'x' }), 422],
  ['invalid id', JSON.stringify({ id: 'unknown', description: 'x' }), 422]
]) {
  test(name, async () => assert.equal((await worker.fetch(request(body), env)).status, expected));
}
test('cross-origin and rate limited requests', async () => {
  assert.equal((await worker.fetch(request('{}', { Origin: 'https://example.org' }), env)).status, 403);
  const limited = { LIMITER: { limit: async () => ({ success: false }) } };
  assert.equal((await worker.fetch(request('{}'), limited)).status, 429);
});
test('storage failure', async () => {
  assert.equal((await worker.fetch(request(JSON.stringify({ id, description: 'x' })), env)).status, 503);
});
