import test from 'node:test';
import assert from 'node:assert/strict';
import { chapters, startsInTerminal, tourStep, complete, isTerminalShortcut, parseCommand, recall, suggestions } from '../src/components/terminal/commands.js';
import { validate } from '../src/components/contact/validation.js';
import { getActivity, getRepository, repoSlug } from '../src/components/github/github.js';

const projects = [{ name: 'Smart Grocery' }, { name: 'Smart Hospital Queue Management' }];

test('terminal recognizes portfolio commands and resolves only known, unambiguous projects', () => {
  for (const command of ['help', 'whoami', 'skills', 'skills --3d', 'projects', 'contact', 'theme', 'clear', 'exit']) {
    assert.deepEqual(parseCommand(command, projects), { command });
  }
  assert.equal(parseCommand(' ABOUT ', projects).command, 'whoami');
  for (const name of ['"Smart Grocery"', 'smart-grocery', 'grocer']) {
    assert.equal(parseCommand('open ' + name, projects).project, projects[0]);
  }
  assert.match(parseCommand('open smart', projects).error, /More than one/);
  assert.match(parseCommand('open https://example.org', projects).error, /not found/);
  assert.match(parseCommand('help && exit', projects).error, /Unknown/);
});

test('completion leaves Tab available once complete and history restores the draft', () => {
  assert.equal(complete('', projects), null);
  assert.equal(complete('pr', projects), 'projects');
  assert.equal(complete('projects', projects), null);
  assert.equal(complete('open', projects), 'open ');
  assert.equal(complete('open hos', projects), 'open Smart Hospital Queue Management');
  assert.deepEqual(suggestions('open sma', projects), projects.map(p => 'open ' + p.name));
  assert.deepEqual(recall(['help'], 1, 'draft', -1), { index: 0, text: 'help' });
  assert.deepEqual(recall(['help'], 0, 'draft', 1), { index: 1, text: 'draft' });
});

test('backtick does not hijack typing in form fields', () => {
  const key = { key: '`' };
  assert.ok(isTerminalShortcut(key));
  key.target = { closest: () => true };
  assert.equal(isTerminalShortcut(key), false);
  assert.ok(isTerminalShortcut({ ...key, key: '~', ctrlKey: true }));
  assert.equal(isTerminalShortcut({ ...key, ctrlKey: true, isComposing: true }), false);
});

test('contact validation handles whitespace, optional subject, malformed email and length limits', () => {
  const data = { name: 'Test', email: 'test@example.org', subject: '', message: 'Hello' };
  assert.deepEqual(validate(data), {});
  const invalid = validate({ name: ' ', email: 'bad@', subject: 'x'.repeat(181), message: 'x'.repeat(5001) });
  assert.deepEqual(Object.keys(invalid), ['name', 'email', 'subject', 'message']);
});

test('repository stats accept only HTTPS GitHub project links', () => {
  assert.equal(repoSlug('https://github.com/owner/project.git'), 'owner/project');
  for (const url of ['http://github.com/a/b', 'https://github.com.example.org/a/b', 'https://github.com/a/b/c', null]) {
    assert.equal(repoSlug(url), null);
  }
});

test('GitHub deduplicates requests, shares public stats and serves stale results on rate limits', async t => {
  const calls = [];
  let limited = false;
  const now = Date.now();
  t.mock.method(globalThis, 'fetch', async url => {
    calls.push(url);
    if (limited) return new Response(null, { status: 429, headers: { 'retry-after': '90' } });
    if (url.includes('/repos?')) return Response.json([{
      html_url: 'https://github.com/owner/project', language: 'JavaScript',
      stargazers_count: 4, forks_count: 2,
    }]);
    return Response.json({ public_repos: 1 });
  });
  const [activity] = await Promise.all([getActivity(), getActivity()]);
  assert.equal(calls.length, 2);
  assert.ok(calls.includes('https://api.github.com/users/Abirshdev'));
  assert.equal(activity.total, 1);
  assert.equal((await getRepository('owner/project')).data.stars, 4);
  assert.equal(calls.length, 2);
  limited = true;
  t.mock.method(Date, 'now', () => now + 16 * 60 * 1000);
  const stale = await getActivity();
  assert.ok(stale.limited && stale.stale);
  assert.deepEqual(stale.repos, activity.repos);
  const count = calls.length;
  const absent = await getRepository('owner/new');
  assert.ok(absent.limited && !absent.data);
  assert.equal(calls.length, count);
});

test('the terminal is opt-in and never covers a recruiter landing or a section link', () => {
  assert.equal(startsInTerminal('#terminal'), true);
  for (const hash of ['', '#', '#main', '#home', '#all-projects', '#resume', ...chapters.map(item => '#' + item.id)]) {
    assert.equal(startsInTerminal(hash), false);
  }
});

test('the tour covers the portfolio end to end and can move back or finish', () => {
  assert.deepEqual(chapters.map(item => item.id), [
    'about', 'projects', 'skills', 'experience', 'github', 'testimonials', 'blog', 'contact',
  ]);
  let step = tourStep('tour');
  for (let i = 0; i < chapters.length; i++) {
    assert.equal(step, i);
    assert.equal(tourStep('back', step), i === 0 ? null : i - 1);
    step = tourStep('next', step);
  }
  assert.equal(step, null);
  assert.equal(tourStep('next', undefined), null);
});

test('visitors can read every chapter or jump to its section by command', () => {
  for (const { command, id } of chapters) {
    assert.equal(parseCommand(command, projects).command, command);
    assert.deepEqual(parseCommand('go ' + id, projects), { command: 'go', id });
  }
  for (const command of ['tour', 'all', 'next', 'back', 'intro', 'resume']) {
    assert.equal(parseCommand(command, projects).command, command);
  }
  assert.equal(parseCommand('portfolio', projects).command, 'all');
  assert.equal(parseCommand('browse', projects).command, 'exit');
  assert.equal(complete('go pro', projects), 'go projects');
  assert.equal(complete('to', projects), 'tour');
  assert.ok(parseCommand('go admin', projects).error);
  assert.ok(parseCommand('go https://example.org', projects).error);
});
