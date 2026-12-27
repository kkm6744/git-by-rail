import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { chinese, english } from '../docs/src/language.mjs';
import { demoLink, demoOptions } from '../docs/src/demo.mjs';
import { palettes } from '../docs/src/palettes.mjs';
import { durations } from '../docs/src/render.mjs';

test('studio controls have translated text and accessible names', () => {
  const html = readFileSync('docs/index.html', 'utf8');
  for (const [, kind, key] of html.matchAll(/data-(t|title)="(\w+)"/g)) {
    assert.ok(chinese[key], key);
    if (kind === 'title') assert.ok(english[key], key);
  }
  for (const key of ['shareText', 'shareFailed', 'pngSaved', 'pngFailed']) assert.ok(english[key] && chinese[key]);
});

test('a shared demo preserves all scenery, speed and calendar combinations', () => {
  for (const theme of Object.keys(palettes)) {
    for (const speed of Object.keys(durations)) {
      for (const strip of [false, true]) {
        const settings = { theme, speed, strip };
        const url = new URL(demoLink(settings));
        assert.deepEqual(demoOptions(url.searchParams), settings);
      }
    }
  }
});

test('only display settings can reach the public demo link', () => {
  const input = new URLSearchParams('theme=aurora&strip=1&login=sample&lang=zh&ref=example');
  const settings = { ...demoOptions(input), dates: ['2025-10-15'], levels: [1, 2], login: 'sample' };
  assert.equal(demoLink(settings), 'https://kkm6744.github.io/git-by-rail/?theme=aurora&strip=1');
  assert.equal(demoLink({ theme: 'ember&name=sample', speed: 'extra', strip: 'yes' }),
    'https://kkm6744.github.io/git-by-rail/');
});

test('unknown demo settings fall back to the original preview', () => {
  const input = new URLSearchParams('theme=constructor&speed=__proto__&strip=2');
  assert.deepEqual(demoOptions(input), { theme: 'midnight', speed: 'normal', strip: false });
});
