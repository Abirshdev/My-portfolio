import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import express from 'express';
import { contactPayload } from '../../client/src/components/contact/validation.js';

test('contact receipts validate input, omit personal data and identify local storage', async t => {
  // Force the local adapter before importing the router, regardless of the host's configuration.
  process.env.SUPABASE_URL = 'https://your-project.supabase.co';
  process.env.NODE_ENV = 'test';
  const { isSupabaseConfigured, localStore } = await import('../src/supabase.js');
  assert.equal(isSupabaseConfigured, false);
  const { default: messages } = await import('../src/routes/messages.js');
  const app = express();
  app.use(express.json());
  app.use('/api/messages', messages);
  const server = app.listen(0, '127.0.0.1');
  t.after(() => server.close());
  await once(server, 'listening');
  const url = 'http://127.0.0.1:' + server.address().port + '/api/messages';
  const submit = overrides => fetch(url, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: ' Test ', email: 'test@example.org', message: ' Hello ', ...overrides }),
  });
  for (const invalid of [{ name: ' ' }, { subject: {} }, { email: 'bad@' }, { name: 'a\nb' }, { message: 'x'.repeat(5001) }]) {
    assert.equal((await submit(invalid)).status, 400);
  }
  assert.equal(localStore.contact_messages.length, 0);
  const response = await submit();
  assert.equal(response.status, 201);
  assert.deepEqual(await response.json(), { success: true, local: true });
  assert.equal(localStore.contact_messages[0].message, 'Hello');
  const inquiry = contactPayload({
    name: 'Test', email: 'test@example.org', company: 'Example', role: 'Developer',
  }, true);
  const receipt = await submit(inquiry);
  assert.equal(receipt.status, 201);
  assert.deepEqual(await receipt.json(), { success: true, local: true });
  assert.equal(localStore.contact_messages[0].subject, 'Hiring inquiry — Developer');
  assert.match(localStore.contact_messages[0].message, /Company · Example/);
  process.env.NODE_ENV = 'production';
  assert.equal((await submit()).status, 503);
  assert.equal(localStore.contact_messages.length, 2);
});
