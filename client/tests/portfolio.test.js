import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { projectsForSkill, skills } from '../src/data/skills.js';
import { availableFilters } from '../src/data/projectFilters.js';
import { shouldPlayIntro, introPose, durationMs, portraitCrop } from '../src/components/3d/introPlayback.js';
import { supportsWebGL } from '../src/utils/supportsWebGL.js';

const projects = JSON.parse(readFileSync(new URL('../src/data/projects.json', import.meta.url), 'utf8'));

test('skill details use actual tags, including Express.js, and leave unknown ratings blank', () => {
  const matches = name => projectsForSkill(skills.find(skill => skill.name === name), projects);
  assert.deepEqual(matches('Express').map(p => p.name),
    ['Smart Hospital Queue Management', 'Campus PC Entry & Exit Monitoring']);
  assert.deepEqual(matches('Vue.js').map(p => p.name), ['Task Management App']);
  assert.deepEqual(matches('Git'), []);
  assert.equal(skills.find(s => s.name === 'Figma').rating, undefined);
});

test('single-category filters have useful, nonempty results', () => {
  const filters = availableFilters(projects);
  assert.equal(projects.filter(filters[0].matches).length, 5);
  for (const filter of filters.slice(1)) {
    const count = projects.filter(filter.matches).length;
    assert.ok(count > 0 && count < projects.length, filter.label);
  }
  assert.ok(filters.some(filter => filter.label === 'Vue.js'));
});

test('multiple project categories and an empty response both work', () => {
  const rows = [{ category: 'frontend' }, { category: 'backend' }];
  const options = availableFilters(rows);
  assert.deepEqual(options.map(item => item.label), ['All', 'Frontend', 'Backend']);
  assert.deepEqual(rows.filter(options[1].matches), [rows[0]]);
  assert.equal(availableFilters([]).length, 1);
});

test('WebGL detection handles missing contexts, blocked contexts, and releases its probe', () => {
  assert.equal(supportsWebGL({ getContext: () => null }), false);
  assert.equal(supportsWebGL({ getContext() { throw new Error('Blocked'); } }), false);
  let released = false;
  const context = { getExtension: () => ({ loseContext() { released = true; } }) };
  assert.equal(supportsWebGL({ getContext: type => type === 'webgl2' && context }), true);
  assert.equal(released, true);
});

test('3D intro only plays on request and respects reduced motion and data saver', () => {
  assert.equal(shouldPlayIntro('#intro', false, false), true);
  for (const hash of ['', '#', '#projects', '#home', '#terminal', '#skills', '#contact', '#resume']) {
    assert.equal(shouldPlayIntro(hash, false, false), false);
  }
  assert.equal(shouldPlayIntro('#intro', true, false), false);
  assert.equal(shouldPlayIntro('#intro', false, true), false);
});

test('portrait stays square and inside the source image at either resolution', () => {
  for (const [width, height] of [[480, 443], [880, 813]]) {
    const { repeat: [w, h], offset: [x, y] } = portraitCrop(width, height);
    assert.ok(Math.abs(w * width - h * height) < .001);
    assert.ok(x >= 0 && x + w <= 1 && y >= 0 && y + h <= 1);
    assert.ok(Math.abs(x + w / 2 - .47) < .001);
    assert.ok(Math.abs(y + h / 2 - .525) < .001);
  }
});

test('intro keeps the photo visible while turning to face forward and stops at its last pose', () => {
  const end = durationMs / 1000;
  assert.deepEqual(introPose(-1), introPose(0));
  assert.ok(Math.abs(introPose(0).turn) < Math.PI / 4);
  assert.ok(introPose(0).scale < introPose(end * .7).scale);
  assert.ok(Math.abs(introPose(end * .7).turn) < .2);
  assert.ok(introPose(end).glint > introPose(0).glint);
  assert.deepEqual(introPose(end + 2), introPose(end));
});
