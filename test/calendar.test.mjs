import assert from 'node:assert/strict';
import test from 'node:test';
import { demoCalendar, fromDates, fromCalendar, validLogin } from '../docs/src/calendar.mjs';

function dateAt(day) {
  return new Date(Date.UTC(2024, 0, 1 + day)).toISOString().slice(0, 10);
}

function html(count = 371, skip = -1) {
  const cells = Array.from({ length: count }, (_, i) => i === skip ? ''
    : `<td data-level='${i % 5}' id="d-${i}" data-date="${dateAt(i)}"></td>`);
  return cells.reverse().join('\n');
}

test('364 consecutive days including leap day, clipped on both sides', () => {
  const calendar = fromDates([0, 1, 59, 364, 365].map(dateAt).join('\r\n'), dateAt(364));
  assert.equal(calendar.start, '2024-01-02');
  assert.equal(calendar.end, dateAt(364));
  assert.equal(calendar.levels.length, 364);
  assert.deepEqual(calendar.levels.flatMap((n, index) => n ? [index] : []), [0, 58, 363]);
});

test('repeated days use the peak inside the window, ignoring outliers outside', () => {
  const entries = [0, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3];
  const logs = entries.concat(Array(80).fill(500)).map(dateAt).join('\n');
  assert.deepEqual(fromDates(logs, dateAt(363)).levels.slice(0, 5), [1, 2, 3, 4, 0]);
});

test('bad dates, raw log text and empty ranges are rejected', () => {
  for (const input of ['', '2023-02-29', '2023-13-01', '14/12/2024', 'commit message', '1999-01-01']) {
    assert.throws(() => fromDates(input, '2025-01-01'));
  }
  assert.throws(() => fromDates('2023-01-31', '2023-01-32'));
});

test('the newest 364 calendar cells are sorted by date, regardless of HTML order', () => {
  const data = fromCalendar(html() + '<script>never evaluated</script>');
  assert.equal(data.start, dateAt(7));
  assert.equal(data.end, dateAt(370));
  assert.deepEqual(data.levels, Array.from({ length: 364 }, (_, i) => (i + 7) % 5));
});

test('incomplete, duplicate and invalid cells fail closed', () => {
  for (const input of [html(363), html(371, 21), html() + html(1), html(401),
    html().replace("level='0'", "level='5'"), '<html>unavailable</html>']) {
    assert.throws(() => fromCalendar(input));
  }
});

test('a quiet year is valid even with no lit windows', () => {
  const empty = html().replace(/data-level='\d'/g, "data-level='0'");
  assert.ok(fromCalendar(empty).levels.every(level => level === 0));
});

test('GitHub login is a single account name', () => {
  for (const name of ['a', 'octocat', 'a-b', 'X'.repeat(39)]) assert.ok(validLogin(name));
  for (const name of ['', '../foo', 'x/y', '-a', 'a-', 'a--b', 'a?x', 'a'.repeat(40)]) {
    assert.ok(!validLogin(name));
  }
});

test('synthetic data is reproducible and varies with the seed', () => {
  assert.deepEqual(demoCalendar(), demoCalendar(7));
  assert.notDeepEqual(demoCalendar(), demoCalendar(42));
});
