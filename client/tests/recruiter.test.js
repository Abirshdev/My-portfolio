import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildTimeline, publicReviews, resume } from '../src/data/resume.js';
import { studyFor } from '../src/data/caseStudies.js';
import { complete, parseCommand, projectSlug } from '../src/components/terminal/commands.js';
import { validate, contactPayload, emailDraft } from '../src/components/contact/validation.js';

const file = path => readFileSync(new URL('../' + path, import.meta.url));
const projects = JSON.parse(file('src/data/projects.json'));

test('resume command, alias, destination and download are available', () => {
  for (const cmd of ['resume', 'cv']) assert.deepEqual(parseCommand(cmd, []), { command: 'resume' });
  assert.deepEqual(parseCommand('go resume', []), { command: 'go', id: 'resume' });
  assert.equal(file('public' + resume.pdf).subarray(0, 5).toString(), '%PDF-');
});

test('timeline and reviews exclude seed claims and retain new content', () => {
  const entries = buildTimeline([
    { company: 'Smart Grocery Solutions', title: 'Seed entry' },
    { id: 'test', title: 'Test entry', type: 'Internship', description: 'One\n- Two' },
  ]);
  assert.deepEqual(entries[0].bullets, ['One', 'Two']);
  assert.ok(entries.some(row => row.type === 'Education'));
  assert.doesNotMatch(JSON.stringify(entries), /Seed entry|40%/);
  assert.deepEqual(publicReviews([{ author_name: 'Solomon A.', content: 'seed' }]), []);
  assert.equal(publicReviews([{ author_name: 'Test', content: 'Test' }]).length, 1);
});

test('each featured repository has a case study, code proof and local WebP', () => {
  for (const item of projects.filter(p => p.is_featured)) {
    const study = studyFor({ ...item, id: 'different-id' });
    assert.ok(study.problem && study.contribution && study.result && study.decisions.length && study.flow.length);
    assert.match(study.commit, /^[a-f0-9]{40}$/);
    assert.equal(file('public' + study.image).subarray(8, 12).toString(), 'WEBP');
    assert.equal(studyFor({ ...item, github_url: 'https://github.com/another/owner' }), undefined);
  }
});

test('hiring inquiry preserves normal requirements and discards inactive fields', () => {
  const values = { name: ' Test ', email: 'test@example.org', subject: 'General', message: '', company: '', role: '' };
  assert.deepEqual(validate(values, true), {});
  assert.ok(validate(values).message);
  assert.ok(contactPayload(values, true).message);
  assert.ok(validate({ ...values, company: 'line\nbreak' }, true).company);
  const full = { ...values, message: 'm'.repeat(4800), company: 'a'.repeat(80), role: 'b'.repeat(80) };
  const data = contactPayload(full, true);
  assert.ok(data.message.length <= 5000 && data.subject.length <= 180);
  assert.deepEqual(validate(data), {});
  assert.doesNotMatch(JSON.stringify(data), /General/);
  assert.doesNotMatch(JSON.stringify(contactPayload(full, false)), /aaaa|bbbb/);
});

test('social preview and Person data are available before React loads', () => {
  const html = file('index.html').toString();
  const person = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  assert.equal(person['@type'], 'Person');
  assert.ok(person.sameAs.some(link => link.includes('linkedin.com/in/')));
  for (const property of ['og:image', 'twitter:image']) {
    const image = new URL(html.match(new RegExp(property + '" content="([^"]+)"'))[1]);
    assert.equal(image.origin, new URL(person.url).origin);
    assert.ok(file('public' + image.pathname).length);
  }
});

test('delivery fallback keeps the draft and encodes mail parameters', () => {
  const draft = new URL(emailDraft('recipient@example.org', {
    name: 'Sender', email: 'sender@example.org', subject: 'Role & team',
    message: 'Node.js & React\n&bcc=someone@example.org',
  }));
  assert.equal(draft.protocol, 'mailto:');
  assert.equal(draft.searchParams.get('subject'), 'Role & team');
  assert.ok(draft.searchParams.get('body').includes('&bcc=someone@example.org'));
  assert.equal(draft.searchParams.has('bcc'), false);
});

test('all public project slugs open the corresponding modal, including the campus title with punctuation', () => {
  for (const project of projects) {
    const command = 'open ' + projectSlug(project);
    assert.equal(parseCommand(command, projects).project, project);
    assert.equal(complete(command, projects), 'open ' + project.name);
  }
  assert.equal(parseCommand('open campus-pc-entry-exit-monitoring', projects).project.name, 'Campus PC Entry & Exit Monitoring');
  assert.equal(parseCommand('open shqms', projects).project.name, 'Smart Hospital Queue Management');
  assert.match(parseCommand('open smart', projects).error, /More than one/);
});

test('remote preference and project ownership reflect the confirmed public profile', () => {
  assert.equal(resume.workPreference, 'Open to remote work');
  for (const project of projects.filter(item => item.is_featured)) {
    assert.match(studyFor(project).type, project.name.startsWith('Campus') ? /^Team project/ : /^Solo project/);
  }
});

test('gold text reaches 7:1 and secondary text reaches 4.5:1 in both themes', () => {
  const css = file('src/styles/portfolio.css').toString();
  const themes = [...css.matchAll(/:root[^{}]*\{([^}]*--primary:[^}]+)\}/g)];
  assert.equal(themes.length, 2);
  for (const [, variables] of themes) {
    function luminance(key) {
      const color = key.startsWith('#') ? key.slice(1) : variables.match(new RegExp('--' + key + ': #([a-f0-9]{6})'))[1];
      return color.match(/../g).reduce((sum, channel, i) => {
        const c = parseInt(channel, 16) / 255;
        return sum + [.2126, .7152, .0722][i] * (c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4);
      }, .05);
    }
    for (const fg of ['primary', 'primary-dark', 'text-2', 'text-3']) {
      for (const bg of ['bg', 'bg-2', 'bg-3', 'surface', 'surface-2']) {
        const ratio = luminance(fg) / luminance(bg);
        assert.ok(Math.max(ratio, 1 / ratio) >= (fg.startsWith('primary') ? 7 : 4.5), fg + ' on ' + bg);
      }
    }
    const fill = css.match(/--gold:\s*(#[a-f0-9]{6})/)[1];
    const ink = css.match(/\.btn-primary,[^{]+\{[^}]* color:\s*(#[a-f0-9]{6})/)[1];
    assert.ok(luminance(fill) / luminance(ink) >= 7);
  }
});
