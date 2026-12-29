#!/usr/bin/env node
import { parseArgs } from 'node:util';
import { demoCalendar, fromCalendar, fromDates, maxBytes, validLogin } from './docs/src/calendar.mjs';
import { ticketSvg } from './docs/src/ticket.mjs';
import { render } from './docs/src/render.mjs';

const help = `Git by Rail • an animated SVG on standard output

  node cli.mjs --demo > train.svg
  node cli.mjs --user octocat --theme aurora > train.svg
  git log --format=%as | node cli.mjs --stdin > train.svg
  node cli.mjs --calendar < contributions.html > train.svg

Choose one source
  --demo         A repeatable fictional year
  --user NAME    Public GitHub contribution levels, requested without credentials
  --stdin        One YYYY-MM-DD per line, repeated dates count separately
  --calendar     Saved GitHub contribution HTML on standard input

Options
  --end DATE     Last day of the 364-day window for --stdin (default today UTC)
  --theme NAME   midnight (default), alpine, ember, aurora
  --speed NAME   slow, normal (default), fast
  --strip        Include a synchronized calendar
  --ticket       Frame the train with dates, calendar and activity statistics
  --still        Draw a single frame without animation
  --help         Show this message`;

async function read(stream) {
  const chunks = [];
  let bytes = 0;
  for await (const chunk of stream) {
    bytes += chunk.byteLength;
    if (bytes > maxBytes) throw new Error('Input exceeds 4 MiB.');
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString('utf8');
}

async function publicCalendar(login) {
  if (!validLogin(login)) throw new Error('Invalid GitHub username.');
  const response = await fetch(`https://github.com/users/${login}/contributions`, {
    headers: { 'User-Agent': 'git-by-rail', Accept: 'text/html' },
    redirect: 'error',
    credentials: 'omit',
    signal: AbortSignal.timeout(20_000)
  });
  if (!response.ok) throw new Error(`GitHub returned HTTP ${response.status}. Try --calendar or --stdin.`);
  return fromCalendar(await read(response.body));
}

async function main() {
  const string = { type: 'string' };
  const flag = { type: 'boolean' };
  const { values } = parseArgs({ options: {
    user: string, demo: flag, stdin: flag, calendar: flag, end: string,
    theme: string, speed: string, still: flag, strip: flag, ticket: flag, help: flag
  } });
  if (values.help) return console.log(help);
  if (['user', 'demo', 'stdin', 'calendar'].filter(key => values[key] !== undefined).length !== 1) {
    throw new Error('Choose one of --user, --demo, --stdin or --calendar. See --help.');
  }
  if (values.end !== undefined && !values.stdin) throw new Error('--end requires --stdin.');
  let data;
  if (values.demo) data = demoCalendar();
  else if (values.stdin) data = fromDates(await read(process.stdin), values.end);
  else if (values.calendar) data = fromCalendar(await read(process.stdin));
  else data = await publicCalendar(values.user);
  console.log(values.ticket ? ticketSvg(data, values) : render(data.levels, values));
}

main().catch(error => {
  const message = error.message === 'fetch failed'
    ? 'Cannot reach GitHub. Try --calendar with a saved page or --stdin with Git dates.'
    : error.message;
  console.error('git-by-rail:', message);
  process.exitCode = 1;
});
