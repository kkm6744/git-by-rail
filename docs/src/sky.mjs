import { Pixels, width, gradient } from './pixels.mjs';
import { randomSequence } from './calendar.mjs';

function sun(p, theme, color) {
  const [x, y, r] = theme === 'ember' ? [413, 79, 43]
    : theme === 'alpine' ? [414, 49, 20] : [412, 53, 26];
  p.add(`<radialGradient id="halo"><stop stop-color="${color.glow}" stop-opacity=".7"/>
    <stop offset="1" stop-color="${color.glow}" stop-opacity="0"/></radialGradient>
    <circle cx="${x}" cy="${y}" r="90" fill="url(#halo)"/>`);
  p.add('<g opacity=".09">');
  p.disc(x, y, r + 10, color.sun);
  p.disc(x, y, r + 4, color.sun);
  p.add('</g>');
  p.disc(x, y, r, color.sun);
  if (theme === 'midnight' || theme === 'aurora') {
    p.add('<g opacity=".16">');
    for (const [dx, dy, size] of [[-14, 5, 4], [-11, 11, 2], [-6, 15, 4], [15, -8, 5], [9, -14, 2]]) {
      p.disc(x + dx, y + dy, size, color.glow);
    }
    p.add('</g>');
  }
}

function stars(p, c, theme) {
  const random = randomSequence(129);
  p.add(`<defs><path id="star" fill="${c.stars}" d="M0 -3h1v3h3v1H1v3H0V1h-3V0h3Z"/></defs>`);
  for (let layer = 0; layer < 3; layer++) {
    p.add(`<g opacity="${[0.35, 0.65, 1][layer]}" class="stars${layer}">`);
    for (let i = 0; i < (theme === 'ember' ? 14 : 55); i++) {
      const x = Math.floor(random() * width);
      const y = Math.floor(random() * 78);
      if (Math.hypot(x - 412, y - 53) < 31) continue;
      if (i < 2) p.use('star', x, y);
      else p.rect(x, y, 1, 1, c.stars);
    }
    p.add('</g>');
  }
  if (theme !== 'ember') {
    p.add(`<g class="meteor"><path d="M340 8l-41 21" stroke="${c.stars}" opacity=".4"/>
      <path d="M311 23l-12 6" stroke="${c.stars}"/><path fill="${c.stars}" d="M298 28h3v2h-3z"/></g>`);
  }
}

function northernLights(p) {
  p.add(`<defs><linearGradient id="ribbon" x2="0" y2="1">
    <stop stop-color="#24fbd7" stop-opacity="0"/><stop offset=".78" stop-color="#31ecbc" stop-opacity=".4"/>
    <stop offset="1" stop-color="#97ffc1"/></linearGradient></defs><g class="curtain">`);
  const random = randomSequence(331);
  for (let x = 0; x < width + 30; x += 2) {
    const bottom = Math.round(50 + 21 * Math.cos(x / 45) + 5 * Math.cos(x / 18));
    const h = 28 + Math.round(random() * 52);
    p.add(`<path fill="url(#ribbon)" opacity="${(random() * .38 + .32).toFixed(2)}" d="M${x} ${bottom}l22 -${h}h2l-22 ${h}Z"/>`);
  }
  p.add('</g>');
}

function cloudShape(p, id, seed, colors) {
  const random = randomSequence(seed);
  p.add(`<g id="${id}">`);
  const lobes = [[8, 9, 5], [17, 8, 9], [25, 7, 8], [36, 2, 13], [47, -2, 17],
    [62, 1, 13], [73, 7, 9], [86, 7, 6], [97, 8, 5], [107, 9, 3]];
  const profile = Array.from({ length: 62 }, (_, i) => {
    const x = i * 2;
    const ys = lobes.filter(([cx, , r]) => Math.abs(cx - x) <= r)
      .map(([cx, cy, r]) => cy - Math.sqrt(r ** 2 - (cx - x) ** 2));
    return Math.round(Math.min(10, Math.min(...ys) + random() * 1.5));
  });
  p.ridge(profile, 11, colors[2]);
  p.ridge(profile.map((h, i) => Math.min(11, h + 3 + Math.floor(2 * Math.sin(i / 3)))), 11, colors[1]);
  p.ridge(profile.map((h, i) => Math.min(11, h + 7 + Math.floor(3 * Math.sin(i / 6)))), 11, colors[0]);
  for (let i = 0; i < 20; i++) {
    p.rect(Math.floor(random() * 72) - 10, 7 + Math.floor(random() * 12),
      Math.ceil(random() * 25) + 4, 1, colors[i % 3]);
  }
  p.add('</g>');
}

export function sky(theme, c) {
  const p = new Pixels();
  p.add(`<defs>${gradient('sky', c.sky)}</defs>`);
  p.rect(0, 0, width, 127, 'url(#sky)');
  if (theme === 'aurora') northernLights(p);
  if (theme !== 'alpine') stars(p, c, theme);
  sun(p, theme, c);
  p.add('<defs>');
  cloudShape(p, 'cloud', 65, c.cloud);
  p.add(`</defs><g opacity="${theme === 'aurora' ? .38 : .92}" class="drift">`);
  const high = theme === 'alpine' ? 1.5 : 1;
  for (const [x, y, sx, sy] of [
    [-55, 36, 2.12, .8], [58, 46, 1.44, .4], [159, 47, .67, .18],
    [258, 65, 1.7, .32], [359, 73, 1.16, .19], [432, 62, 2.5, .82], [479, 37, 1.97, .88]
  ]) {
    p.add(`<use href="#cloud" transform="translate(${x} ${y}) scale(${sx} ${(sy * high).toFixed(2)})"/>`);
  }
  p.add('</g>');
  if (theme === 'alpine' || theme === 'ember') {
    p.add(`<g class="flock" fill="${c.peaks[3]}">`);
    for (const [x, y] of [[324, 37], [310, 43], [340, 41], [299, 40], [332, 47]]) {
      p.add(`<path d="M${x} ${y}h3v1h1v1h1v-1h2v-1h2v1h-2v1h-2v1h-1v-1h-2v-1h-2z"/>`);
    }
    p.add('</g>');
  }
  return p.toString();
}
