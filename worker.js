const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const reply = status => new Response(null, { status, headers: { 'Cache-Control': 'no-store' } });

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== '/api/feedback') return reply(404);
    if (request.method !== 'POST') return reply(405);
    if (request.headers.get('Origin') !== url.origin) return reply(403);
    if (request.headers.get('Content-Type') !== 'application/json') return reply(415);
    try {
      const { success } = await env.LIMITER.limit({ key: request.headers.get('CF-Connecting-IP') || 'local' });
      if (!success) return reply(429);
      const reader = request.body?.getReader();
      if (!reader) return reply(400);
      const decoder = new TextDecoder();
      let bytes = 0;
      let body = '';
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        bytes += value.length;
        if (bytes > 32768) {
          await reader.cancel();
          return reply(413);
        }
        body += decoder.decode(value, { stream: true });
      }
      let data;
      try { data = JSON.parse(body + decoder.decode()); } catch { return reply(400); }
      if (!data || typeof data.id !== 'string' || !uuid.test(data.id) ||
          typeof data.description !== 'string' || data.description.length > 4000 ||
          !data.description.trim() || Object.keys(data).length !== 2) return reply(422);
      const description = data.description.trim();
      const result = await env.DB.prepare(
        'INSERT INTO feedback(id, description) VALUES (?, ?) ON CONFLICT(id) DO NOTHING'
      ).bind(data.id, description).run();
      if (!result.meta.changes) {
        const row = await env.DB.prepare('SELECT description FROM feedback WHERE id = ?').bind(data.id).first();
        return reply(row?.description === description ? 200 : 409);
      }
      return reply(201);
    } catch {
      return reply(503);
    }
  }
};
