import { width, height } from './pixels.mjs';
import { palettes } from './palettes.mjs';
import { days } from './calendar.mjs';
import { sky } from './sky.mjs';
import { valley } from './valley.mjs';
import { railway, loopWidth } from './train.mjs';
import { pointerMotion, stripHeight, timetable } from './timetable.mjs';
import { bridge, foreground } from './foreground.mjs';

const motion = `
@keyframes travel{to{transform:translateX(${loopWidth}px)}}
@keyframes vapor{
  0%{transform:translate(0,0) scale(.28);opacity:.92}
  16%{transform:translate(-16px,-12px) scale(.64);opacity:.7}
  32%{transform:translate(-37px,-15px) scale(.92);opacity:.66}
  52%{transform:translate(-71px,-24px) scale(1.28);opacity:.46}
  78%{transform:translate(-121px,-27px) scale(1.7);opacity:.24}
  100%{transform:translate(-157px,-36px) scale(2);opacity:0}}
@keyframes glint{from{opacity:.28}to{opacity:1}}
@keyframes drift{to{transform:translateX(26px)}}
@keyframes water{to{transform:translateX(-6px);opacity:.18}}
@keyframes down{0%,80%{opacity:0}82%{opacity:1;transform:translate(0,0)}
  90%,100%{opacity:0;transform:translate(-118px,60px)}}
@keyframes drive{0%,100%{transform:translate(2px,0)}25%{transform:translate(0,2px)}
  50%{transform:translate(-2px,0)}75%{transform:translate(0,-2px)}}
@keyframes curl{to{transform:rotate(17deg)}}
.rail .steam{animation:vapor 3s linear infinite}
.rail .rod{animation:drive .48s linear infinite}
.rail .stars1,.rail .beacon{animation:glint 2.6s ease-in-out infinite alternate}
.rail .stars2{animation:glint 1.4s ease-in-out infinite alternate-reverse}
.rail .meteor{animation:down 9s linear infinite}
.rail .tail{animation:curl 2s ease-in-out alternate infinite;transform-origin:-5px -1px}
.rail .wave0,.rail .wave2{animation:water 2s steps(6) infinite alternate}
.rail .wave1{animation:water 1.5s steps(4) infinite alternate-reverse}
.rail .drift,.rail .flock{animation:drift 26s linear infinite alternate}
.rail .curtain{animation:glint 6s ease-in-out infinite alternate}
`;

export const durations = { slow: 120, normal: 80, fast: 52 };

// All markup is generated from fixed palettes and bounded, validated light levels.
export function render(levels, { theme = 'midnight', speed = 'normal', still = false, strip = false } = {}) {
  if (!Array.isArray(levels) || levels.length !== days ||
      Array.from(levels).some(n => !Number.isInteger(n) || n < 0 || n > 4)) {
    throw new Error('Expected exactly 364 light levels from 0 to 4.');
  }
  if (typeof theme !== 'string' || !Object.hasOwn(palettes, theme)) throw new Error('Unknown theme.');
  if (typeof speed !== 'string' || !Object.hasOwn(durations, speed)) throw new Error('Unknown speed.');
  const c = palettes[theme];
  const fullHeight = height + (strip ? stripHeight : 0);
  const pointer = strip ? `${pointerMotion()}.rail .cursor{animation:pointer ${durations[speed]}s steps(1,end) infinite}` : '';
  const style = still ? '' : `<style>@media (prefers-reduced-motion:no-preference){
    .rail .journey{animation:travel ${durations[speed]}s linear infinite}${motion}${pointer}}</style>`;
  const snow = theme === 'aurora';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1152" height="${fullHeight * 2}" viewBox="0 0 ${width} ${fullHeight}" class="rail" role="img" shape-rendering="crispEdges">
<title>Git by Rail · ${theme}</title>
<desc>A pixel train crossing a mountain lake. One carriage per week. Each window is a day, with brighter windows for higher activity.</desc>
${style}
${sky(theme, c)}
${valley(theme, c)}
${railway(c, levels)}
${bridge(c, snow)}
${foreground(c, snow)}${strip ? timetable(c, levels) : ''}
</svg>`;
}
