import test from 'node:test';
import assert from 'node:assert/strict';
import { demoCalendar, fromDates } from '../docs/src/calendar.mjs';
import { activityStats, ticketSvg } from '../docs/src/ticket.mjs';

test('lit windows and consecutive days include runs across carriage boundaries', () => {
  assert.deepEqual(activityStats([1, 0, 0, 0, 0, 3, 1, 4]), { active: 4, best: 3 });
  assert.deepEqual(activityStats(Array(364).fill(0)), { active: 0, best: 0 });
  assert.deepEqual(activityStats(Array(364).fill(2)), { active: 364, best: 364 });
});

test('ticket wraps one synchronized calendar and one train without external resources', () => {
  const data = demoCalendar();
  const svg = ticketSvg(data, { theme: 'aurora', speed: 'fast' });
  assert.equal(svg, ticketSvg(data, { theme: 'aurora', speed: 'fast' }));
  assert.match(svg, /SAMPLE  \/  52 WEEKS/);
  assert.match(svg, /227 ACTIVE DAYS · 17 BEST RUN/);
  assert.equal(svg.match(/class="cursor"/g).length, 1);
  for (const key of ['travel','pointer']) assert.ok(svg.includes('animation:' + key + ' 52s'));
  assert.doesNotMatch(svg, /<script|<image|foreignObject|href=(?!["']#)|url\((?!#)|@import/i);
  const still = ticketSvg(data, { still: true }, true);
  assert.match(still, /示例数据/);
  assert.doesNotMatch(still, /<style|@keyframes/);
});

test('ticket reports active weeks, counts duplicate dates only once, and rejects injected text', () => {
  const data = fromDates('2025-12-23\n2025-12-23\n2025-12-24\n2025-12-31', '2025-12-31');
  const svg = ticketSvg(data);
  assert.match(svg, /3 ACTIVE DAYS · 2 BEST RUN \(DAYS\) · 2 ACTIVE WEEKS/);
  assert.doesNotMatch(svg, /2025-12-23/);
  assert.throws(() => ticketSvg({ ...data, start: '</text><script>' }), /Invalid ticket/);
  assert.throws(() => ticketSvg({ ...data, end: undefined }), /Invalid ticket/);
  assert.match(ticketSvg({levels: Array(364).fill(0)}), /0 ACTIVE DAYS/);
});
