import { Pixels, width, height } from './pixels.mjs';
import { carWidth, weekPosition, loopWidth } from './train.mjs';

export const stripHeight = 59;

// The pointer advances when the leading edge of the next carriage crosses the center.
// It waits on the previous column during the gap between trains.
export function pointerMotion() {
  const frames = ['0%{transform:translateX(0)}'];
  for (let i = 1; i < 52; i++) {
    const percent = (weekPosition(i) - carWidth / 2) / loopWidth * 100;
    frames.push(`${percent.toFixed(4)}%{transform:translateX(${i * 10}px)}`);
  }
  return `@keyframes pointer{${frames.join('')}}`;
}

export function timetable(c, levels) {
  const p = new Pixels();
  p.rect(0, height, width, stripHeight, c.ink);
  p.rect(0, height, width, 1, c.trim);
  const start = height + 11;
  for (let light = 0; light < 5; light++) {
    levels.forEach((n, i) => {
      if (n !== light) return;
      const x = 29 + Math.floor(i / 7) * 10;
      const y = start + (i % 7) * 5;
      p.rect(x, y, 8, 4, n ? c.lights[n] : c.trim);
    });
  }
  p.rect(29, start + 39, 518, 1, c.edge);
  p.add(`<path class="cursor" fill="${c.sun}" d="M28 266h10v2H28zM30 268h6v2h-6zM32 270h2v1h-2z"/>`);
  return p.toString();
}
