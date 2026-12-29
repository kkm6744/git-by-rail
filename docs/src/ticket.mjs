import { render } from './render.mjs';

export function activityStats(levels) {
  let active = 0;
  let streak = 0;
  let best = 0;
  for (const level of levels) {
    if (level) active++;
    streak = level ? streak + 1 : 0;
    best = Math.max(streak, best);
  }
  return { active, best };
}

export function drawTicket(canvas, image, { calendar, lights, zh }) {
  canvas.width = 1152;
  canvas.height = 800;
  const ctx = canvas.getContext('2d');
  function block(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }
  function label(value, x, y, size, color, align = 'left') {
    ctx.textAlign = align;
    ctx.fillStyle = color;
    ctx.font = 'bold ' + size + 'px monospace';
    ctx.fillText(value, x, y);
  }
  const ink = '#16253a';
  const paper = '#fff5df';
  const red = '#af402b';
  block(0, 0, 1152, 800, paper);
  label('GIT BY RAIL', 48, 62, 40, ink);
  const period = calendar.start ? calendar.start + '  →  ' + calendar.end
    : zh ? '示例数据  /  52 周' : 'SAMPLE  /  52 WEEKS';
  label(period, 1104, 59, 26, red, 'right');
  // Crop the optional player strip. The ticket always prints its own calendar.
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(image, 0, 0, 1152, 432, 0, 92, 1152, 432);
  block(48, 568, 728, 98, ink);
  calendar.levels.forEach((level, i) => {
    block(49 + Math.floor(i / 7) * 14, 569 + i % 7 * 14, 12, 12, lights[level]);
  });
  for (let y = 544; y < 780; y += 16) block(817, y, 2, 8, '#b8a589');
  const { active, best } = activityStats(calendar.levels);
  label(active, 864, 600, 46, red);
  label(zh ? '活跃天数' : 'ACTIVE DAYS', 864, 632, 22, ink);
  label(best, 864, 701, 46, red);
  label(zh ? '最长连续天数' : 'BEST RUN (DAYS)', 864, 734, 22, ink);
  label(zh ? '52 节车厢  /  364 扇窗' : '52 CARRIAGES  /  364 WINDOWS', 48, 715, 25, ink);
  label('kkm6744.github.io/git-by-rail', 48, 757, 24, red);
}

// The optional frame adds two bounded dates and aggregate counts around the same train.
export function ticketSvg(calendar, options = {}, zh = false) {
  const { levels, start, end } = calendar;
  const train = render(levels, { ...options, strip: true });
  const validDate = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s);
  const sample = start === undefined && end === undefined;
  if (!sample && (!validDate(start) || !validDate(end))) throw new Error('Invalid ticket period.');
  const period = sample ? (zh ? '示例数据  /  52 周' : 'SAMPLE  /  52 WEEKS') : start + ' → ' + end;
  const { active, best } = activityStats(levels);
  const weeks = Array.from({ length: 52 }, (_, i) => levels.slice(i * 7, i * 7 + 7).filter(Boolean).length);
  const bars = weeks.map((n, i) => {
    const h = 4 + n * 9;
    return `<rect x="${839 + 5 * i}" y="${745 - h}" width="3" height="${h}"/>`;
  }).join('');
  const numbers = [active, best, weeks.filter(Boolean).length];
  const labels = zh ? ['活跃天数', '最长连续天数', '活跃周数'] : ['ACTIVE DAYS', 'BEST RUN (DAYS)', 'ACTIVE WEEKS'];
  const stats = numbers.map((n, i) => `<g transform="translate(${44 + i * 258} 0)">
    <text y="725" fill="#af402b" font-size="60">${n}</text>
    <text y="765" font-size="22">${labels[i]}</text>
  </g>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1152" height="802" viewBox="0 0 1152 802" role="img">
<title>Git by Rail · ${period}</title>
<desc>${numbers.map((n,i) => n + ' ' + labels[i]).join(' · ')}</desc>
<rect width="1152" height="802" rx="24" fill="#fff5df"/>
<g fill="#16253a" font-family="monospace" font-weight="bold">
  <text x="44" y="60" font-size="40">GIT BY RAIL</text>
  <text x="1108" y="57" font-size="29" fill="#af402b" text-anchor="end">${period}</text>
  ${stats}
  <path d="M790 650v136" stroke="#b8a589" stroke-width="3" stroke-dasharray="8 8"/>
  ${bars}
  <text x="839" y="775" font-size="18">${zh ? '每周活跃天数' : 'ACTIVE DAYS / WEEK'}</text>
</g>
<g transform="translate(0 88)">${train}</g>
</svg>`;
}
