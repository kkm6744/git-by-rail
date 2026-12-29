import { spawnSync } from 'node:child_process';
import test from 'node:test';
import assert from 'node:assert/strict';

function run(args, input = '') {
  return spawnSync(process.execPath, ['cli.mjs', ...args], { input, encoding: 'utf8', timeout: 10000 });
}

test('stdin produces a valid document without echoing input dates', () => {
  const result = run(['--stdin', '--end', '2024-06-18', '--strip'], '2024-06-18\n');
  assert.equal(result.status, 0);
  assert.match(result.stdout, /^<svg/);
  assert.match(result.stdout, /class="cursor"/);
  assert.doesNotMatch(result.stdout, /2024-06-18/);
  assert.equal(result.stderr, '');
});

test('bad requests never write partial SVG output', () => {
  for (const args of [[], ['--user', 'a/b'], ['--stdin', '--demo'], ['--stdin'],
    ['--demo', '--end', '2025-02-01'], ['--calendar'], ['--demo', '--theme', 'bad']]) {
    const result = run(args, 'invalid');
    assert.equal(result.status, 1);
    assert.equal(result.stdout, '');
    assert.ok(result.stderr.trim().startsWith('git-by-rail:'));
  }
});

test('a ticket is opt-in, preserves the end date and supports still mode', () => {
  const result = run(['--stdin','--end','2026-12-31','--ticket','--still'], '2026-12-29\n');
  assert.equal(result.status, 0);
  assert.match(result.stdout, /2026-01-02 → 2026-12-31/);
  assert.match(result.stdout, /class="cursor"/);
  assert.doesNotMatch(result.stdout, /@keyframes|2026-12-29/);
});
