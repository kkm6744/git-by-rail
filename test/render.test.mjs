import { readFileSync } from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { demoCalendar } from '../docs/src/calendar.mjs';
import { render } from '../docs/src/render.mjs';
import { palettes } from '../docs/src/palettes.mjs';
import { loopWidth, weekPosition } from '../docs/src/train.mjs';
import { workflow } from '../docs/src/workflow.mjs';

const { levels } = demoCalendar();
for (const theme of Object.keys(palettes)) {
  test(`${theme} README image is reproducible, bounded and self-contained`, () => {
    const svg = render(levels, { theme, strip: theme === 'aurora' });
    assert.equal(readFileSync(`media/${theme}.svg`, 'utf8'), svg + '\n');
    assert.ok(Buffer.byteLength(svg) < 150 * 1024);
    assert.match(svg, /prefers-reduced-motion/);
    assert.doesNotMatch(svg, /<script|<image|<foreignObject|\son\w+=|href="(?!#)|url\((?!#)|NaN|undefined|Infinity/i);
    const ids = Array.from(svg.matchAll(/ id="([^"]+)"/g), match => match[1]);
    assert.equal(ids.length, new Set(ids).size);
    for (const ref of svg.matchAll(/(?:href="|url\()#([\w-]+)/g)) assert.ok(ids.includes(ref[1]));
  });
}

test('each weekly carriage carries seven days from the engine backwards', () => {
  const svg = render(levels);
  const groups = [...svg.matchAll(/data-week="(\d+)"[^>]*>(.*?)<\/g>/g)];
  assert.equal(groups.length, 52);
  const positions = [];
  for (const [index, [, week, body]] of groups.entries()) {
    assert.equal(Number(week), index + 1);
    const lights = Array.from(body.matchAll(/href="#lit(\d)" x="(\d+)"/g));
    assert.deepEqual(lights.map(m => Number(m[1])), levels.slice(index * 7, index * 7 + 7));
    assert.deepEqual(lights.map(m => Number(m[2])), [62, 53, 44, 35, 26, 17, 8]);
    positions.push(weekPosition(index));
  }
  assert.ok(positions.every((p, i) => p > (positions[i - 1] ?? 0) && p < loopWidth));
});

test('calendar, speed, still frame and loop length are independent', () => {
  const svg = render(levels, { strip: true, speed: 'fast' });
  assert.match(svg, /travel 52s/);
  assert.match(svg, /pointer 52s/);
  assert.match(svg, /translateX\(510px\)/);
  assert.match(svg, new RegExp(`translateX\\(${loopWidth}px\\)`));
  assert.doesNotMatch(render(levels, { still: true }), /<style|@keyframes|<animate/);
  assert.doesNotMatch(render(levels), /class="cursor"/);
});

test('unsupported options and malformed levels cannot reach the SVG', () => {
  for (const input of [[], null, new Array(364), levels.slice(1), [...levels.slice(1), 5], Array(364).fill('1')]) {
    assert.throws(() => render(input));
  }
  for (const value of ['constructor', 'unknown', '<svg>', [], '', '__proto__']) {
    assert.throws(() => render(levels, { theme: value }));
    assert.throws(() => render(levels, { speed: value }));
  }
});

test('downloadable workflow matches the checked-in example', () => {
  assert.equal(workflow('midnight', 'normal'), readFileSync('rail.yml', 'utf8'));
  assert.match(workflow('ember', 'slow', true), /strip: 'true'/);
  assert.match(workflow('ember', 'fast', false, true), /ticket: 'true'/);
  assert.match(workflow('alpine', 'slow'), /ticket: 'false'/);
  assert.throws(() => workflow('midnight', 'normal\nother: value'));
});
