// Bundle the studio as one double-clickable file with a native browser import map.
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';

const modules = [
  'calendar', 'pixels', 'palettes', 'foreground', 'sky', 'valley', 'train',
  'timetable', 'render', 'ticket', 'player', 'workflow', 'language', 'demo', 'studio'
];

function dataUrl(mime, source) {
  return 'data:' + mime + ';base64,' + Buffer.from(source).toString('base64');
}

const imports = {};
for (const name of modules) {
  const source = readFileSync(`docs/src/${name}.mjs`, 'utf8');
  const local = source.replaceAll("from './", "from 'rail/");
  imports[`rail/${name}.mjs`] = dataUrl('text/javascript', local);
}
const icon = dataUrl('image/svg+xml', readFileSync('docs/icon.svg'));
const css = readFileSync('docs/style.css', 'utf8');
const html = readFileSync('docs/index.html', 'utf8')
  .replaceAll('src="icon.svg"', `src="${icon}"`)
  .replace('href="icon.svg"', `href="${icon}"`)
  .replace('<link rel="stylesheet" href="style.css">', `<style>${css}</style>`)
  .replace('<script type="module" src="src/studio.mjs"></script>',
    `<script type="importmap">${JSON.stringify({ imports })}</script>
     <script type="module">import 'rail/studio.mjs';</script>`);
mkdirSync('dist', { recursive: true });
writeFileSync('dist/git-by-rail.html', html);
