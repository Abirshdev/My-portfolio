import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { emptyFilters, filterProjects, projectStatus } from '../src/data/projectFilters.js';
import { readCalendar, getContributions, nextDay } from '../src/components/github/contributions.js';

const projects = JSON.parse(readFileSync(new URL('../src/data/projects.json', import.meta.url)));

test('status, existing filters and live search combine across title, stack and description', () => {
  const find = filters => filterProjects(projects, { ...emptyFilters, ...filters });
  assert.deepEqual(find({}), projects);
  assert.equal(find({ status: 'live' }).length, 3);
  assert.equal(find({ status: 'in_progress' }).length, 2);
  assert.deepEqual(find({ query: '  DEPARTMENT   socket.io  ', status: 'live', group: 'Featured' }), [projects[0]]);
  assert.deepEqual(find({ query: 'Grocery', status: 'in_progress' }), []);
  assert.deepEqual(find({ query: 'firebase', group: 'Vue.js' }), [projects[4]]);
  assert.deepEqual(find({ query: '   ' }), projects);
  assert.equal(projectStatus({ live_url: '#' }), 'in_progress');
  assert.equal(projectStatus({ live_url: 'https://demo.test' }), 'live');
  assert.equal(projectStatus({ ...projects[0], status: 'in_progress' }), 'in_progress');
});

test('calendar rejects invalid or missing data and navigates by week or day', () => {
  const row = { date: '2024-01-01', count: 0, level: 0 };
  const sample = { total: { 2024: 0 }, contributions: [row] };
  assert.deepEqual(readCalendar(sample, 2024), { total: 0, days: [row] });
  assert.throws(() => readCalendar(sample, 2023));
  assert.throws(() => readCalendar({ ...sample, contributions: [row, row] }, 2024));
  assert.throws(() => readCalendar({ ...sample, contributions: [] }, 2024));
  assert.throws(() => readCalendar({ ...sample, total: { 2024: 1 } }, 2024));
  assert.equal(nextDay('ArrowRight', 0, 366), 7);
  assert.equal(nextDay('ArrowUp', 7, 366), 6);
  assert.equal(nextDay('ArrowLeft', 2, 366), 0);
  assert.equal(nextDay('End', 1, 366), 365);
  assert.equal(nextDay('ArrowDown', 365, 366), 365);
  assert.equal(nextDay('Tab', 0, 366), null);
});

test('yearly requests deduplicate and return saved results when limited, never a fabricated zero', async t => {
  let calls = 0;
  const now = Date.now();
  t.mock.method(globalThis, 'fetch', async url => {
    calls++;
    assert.ok(url.endsWith('/v4/Abirshdev?y=2024'));
    if (calls > 1) return new Response(null, { status: 429 });
    return Response.json({ total: { 2024: 0 }, contributions: [{ date: '2024-01-01', count: 0, level: 0 }] });
  });
  const [first] = await Promise.all([getContributions(2024), getContributions(2024)]);
  assert.equal(first.data.total, 0);
  assert.equal(calls, 1);
  t.mock.method(Date, 'now', () => now + 16 * 60000);
  const stale = await getContributions(2024);
  assert.ok(stale.limited && stale.stale);
  assert.deepEqual(stale.data, first.data);
  assert.equal((await getContributions(2023)).data, undefined);
  assert.equal(calls, 2);
});
