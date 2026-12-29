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
