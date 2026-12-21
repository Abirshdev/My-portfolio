import test from 'node:test';
import assert from 'node:assert/strict';
import { validStatus, withStatus, writeProject } from '../src/projectStatus.js';

test('the API keeps explicit project status and normalizes legacy rows', () => {
  assert.equal(validStatus('live'), true);
  assert.equal(validStatus('in_progress'), true);
  assert.equal(validStatus('unknown'), false);
  assert.equal(withStatus({ live_url: '#' }).status, 'in_progress');
  assert.equal(withStatus({ live_url: 'https://example.org' }).status, 'live');
  assert.equal(withStatus({ live_url: 'https://example.org', status: 'in_progress' }).status, 'in_progress');
});

test('legacy writes are retried only for missing status and preserve explicit choices', async () => {
  const write = async values => 'status' in values
    ? { error: { code: 'PGRST204', message: 'Missing status field' } } : { data: values };
  const values = { live_url: 'https://example.org', status: 'live' };
  assert.deepEqual((await writeProject(write, values)).data, { live_url: values.live_url });
  assert.ok((await writeProject(write, { ...values, status: 'in_progress' })).migrationRequired);
  const error = { code: 'PGRST204', message: 'Missing another field' };
  assert.equal((await writeProject(async () => ({ error }), values)).error, error);
});
