import { writeFileSync } from 'node:fs';
import { demoCalendar } from '../docs/src/calendar.mjs';
import { render } from '../docs/src/render.mjs';
import { palettes } from '../docs/src/palettes.mjs';
import { ticketSvg } from '../docs/src/ticket.mjs';
import { workflow } from '../docs/src/workflow.mjs';

const { levels } = demoCalendar();
for (const theme of Object.keys(palettes)) {
  const image = render(levels, { theme, strip: theme === 'aurora' });
  writeFileSync(`media/${theme}.svg`, image + '\n');
}
writeFileSync('media/ticket.svg', ticketSvg({ levels }, { theme: 'aurora', speed: 'fast' }) + '\n');
writeFileSync('rail.yml', workflow('midnight', 'normal'));
