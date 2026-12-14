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
test('missing upstream service', async () => {
  assert.equal((await worker.fetch(request(JSON.stringify({ id, description: 'x' })), env)).status, 503);
});
test('long report is authenticated and queued through the app service', async () => {
  const description = 'あ'.repeat(5000);
  const calls = [];
  const service = { async fetch(url, init) {
    calls.push(new URL(url).pathname);
    const body = JSON.parse(init.body);
    if (calls.length === 1) {
      assert.match(body.installId, /^questionnaire-/);
      return Response.json({ token: 'test-only' });
    }
    assert.equal(init.headers.Authorization, 'Bearer test-only');
    const { report } = body.data;
    assert.equal(report.id, 'web-' + id);
    assert.equal(report.description, description);
    assert.equal(report.deviceInfo, null);
    assert.equal(report.imageUrl, null);
    return Response.json({ result: { id: report.id, ok: true, queued: true } });
  } };
  assert.equal((await worker.fetch(request(JSON.stringify({ id, description })), { ...env, TRAINLCD: service })).status, 202);
  assert.deepEqual(calls, ['/auth/token', '/postFeedback']);
});
