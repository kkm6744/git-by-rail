// Days are ordered from oldest to newest. The public renderer only receives light levels.
export const days = 52 * 7;
export const maxBytes = 4 * 1024 * 1024;
const dayMs = 86_400_000;

function dayNumber(date) {
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new Error('Expected dates in YYYY-MM-DD format.');
  }
  const time = Date.parse(date + 'T00:00:00Z');
  if (!Number.isFinite(time) || iso(time / dayMs) !== date) throw new Error('Invalid calendar day.');
  return time / dayMs;
}

function iso(number) {
  return new Date(number * dayMs).toISOString().slice(0, 10);
}

export function today() {
  return iso(Math.floor(Date.now() / dayMs));
}

export function randomSequence(seed) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

export function demoCalendar(seed = 7) {
  const random = randomSequence(seed);
  const levels = Array.from({ length: days }, (_, day) => {
    const busy = 0.65 + 0.28 * Math.cos(day * 0.16);
    return random() > (day % 7 === 6 ? 0.38 : busy) ? 0 : 1 + Math.floor(random() * 4);
  });
  return { levels };
}

function windowOf(values, end) {
  const last = dayNumber(end);
  if (end < '0002-01-01') throw new Error('End date too early.');
  const start = last - days + 1;
  const ordered = Array.from({ length: days }, (_, i) => values.get(start + i) ?? 0);
  return { ordered, start: iso(start), end };
}

export function fromDates(text, end = today()) {
  const counts = new Map();
  if (!text.trim()) throw new Error('No dates found.');
  for (const line of text.trim().split(/\r?\n/)) {
    if (!line.trim()) continue;
    const n = dayNumber(line.trim());
    counts.set(n, (counts.get(n) ?? 0) + 1);
  }
  const { ordered, start } = windowOf(counts, end);
  const peak = Math.max(...ordered);
  if (!peak) throw new Error('No dates in these 52 weeks. Choose another end date.');
  const levels = ordered.map(n => n ? Math.ceil(4 * Math.log1p(n) / Math.log1p(peak)) : 0);
  return { levels, start, end };
}

// Parse only quoted attributes from calendar cells. Never insert imported markup into a page.
export function fromCalendar(html) {
  const cells = new Map();
  for (const [tag] of html.matchAll(/<td\b[^<>]*>/gi)) {
    const date = tag.match(/\sdata-date=["']([^"']*)["']/i)?.[1];
    if (date === undefined) continue;
    const level = tag.match(/\sdata-level=["']([0-4])["']/i)?.[1];
    if (!level) throw new Error('Missing or invalid contribution level.');
    const n = dayNumber(date);
    if (cells.has(n)) throw new Error('Duplicate day in the calendar.');
    cells.set(n, Number(level));
    if (cells.size > 400) throw new Error('Expected one calendar.');
  }
  if (cells.size < days) throw new Error('A full GitHub contributions page is required.');
  const last = Math.max(...cells.keys());
  if (last - Math.min(...cells.keys()) + 1 !== cells.size) throw new Error('Incomplete calendar.');
  const { ordered, start, end } = windowOf(cells, iso(last));
  return { levels: ordered, start, end };
}

export function validLogin(name) {
  return typeof name === 'string' && /^[a-z\d](?:[a-z\d-]{0,37}[a-z\d])?$/i.test(name)
    && !name.includes('--');
}
