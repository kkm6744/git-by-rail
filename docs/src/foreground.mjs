import { Pixels, width, height } from './pixels.mjs';
import { randomSequence } from './calendar.mjs';

export function bridge(c, snow) {
  const p = new Pixels();
  p.add(`<defs><g id="arch">
    <path fill="${c.ink}" d="M0 166h72v50H62v-16l-2-9-4-7-6-5-7-3H29l-7 3-6 5-4 7-2 9v16H0Z"/>
    <path fill="${c.trim}" d="M0 168h72v32h-6l-2-11-5-8-7-6-8-3H28l-8 3-7 6-5 8-2 11H0Z"/>
    <path fill="${c.edge}" d="M1 174h16l-4 3H1zM59 174h11v3h-8zM2 185h5v2H2zM66 180h6v2h-6z"/>
    <path fill="${c.trim}" d="M0 201h6v15H0zM66 201h6v15h-6z"/>
    <path fill="${c.ink}" d="M0 190h8v3H0zM64 190h8v3h-8zM0 209h9v7H0zM63 209h9v7h-9z"/>
    </g></defs>`);
  for (let x = -14; x < width; x += 72) p.use('arch', x, 0);
  p.rect(0, 161, width, 9, c.ink);
  p.rect(0, 161, width, 1, snow ? c.snow[0] : c.edge);
  p.rect(0, 167, width, 1, c.trim);
  for (let i = 1; i < width; i += 6) p.rect(i, 163, 4, 1, c.trim);
  for (let i = 4; i < width; i += 18) p.rect(i, 169, 15, 1, c.edge);
  return p.toString();
}

function pine(p, id, seed, colors, snow) {
  const random = randomSequence(seed);
  p.add(`<g id="${id}">`);
  p.rect(-2, -77, 4, 78, colors[0]);
  for (let tier = 0; tier < 11; tier++) {
    const y = tier * 6 - 85;
    const spread = Math.round(3 + tier * 1.58 + random() * 3);
    const shape = [];
    for (let x = -spread; x <= spread; x++) {
      const h = Math.round(Math.abs(x) * .67 + random() * 3);
      shape.push(y + h);
    }
    const bottom = y + Math.round(spread * .64) + 3;
    p.ridge(shape, bottom, colors[1], -spread);
    p.ridge(shape.map(v => Math.min(bottom, v + 2)), bottom + 1, colors[0], -spread);
    if (snow) {
      for (let x = 1; x < spread; x += 3) p.rect(x, shape[x + spread], 3, 1, colors[2]);
    }
  }
  p.add('</g>');
}

function lamp(p, c) {
  p.rect(41, 126, 4, 74, c.tree[0]);
  p.rect(44, 126, 1, 65, c.trim);
  p.rect(39, 184, 8, 18, c.tree[0]);
  p.rect(38, 182, 10, 3, c.tree[0]);
  p.rect(40, 126, 23, 3, c.tree[0]);
  p.rect(39, 120, 7, 4, c.tree[0]);
  p.rect(41, 118, 3, 9, c.tree[0]);
  p.add(`<path fill="${c.tree[0]}" d="M45 137l9-8h-4l-5 4zM59 124h3v6l6 5v2H53v-2l6-5z"/>`);
  p.rect(54, 136, 13, 13, c.tree[0]);
  p.rect(53, 148, 15, 2, c.tree[0]);
  p.rect(59, 149, 3, 3, c.tree[0]);
  p.add('<circle cx="60" cy="142" r="24" fill="url(#halo)" class="beacon"/>');
  p.rect(56, 137, 9, 10, c.lights[3]);
  p.rect(57, 138, 7, 8, c.lights[4]);
  p.rect(60, 137, 1, 10, c.edge);
}

function cat(p, c) {
  p.add('<g transform="translate(98 203)">');
  p.add(`<path class="tail" fill="${c.ink}" d="M-3-4h-6v4h-6v-3h-4v3h2v3h10v-3h5Z"/>`);
  p.add(`<path fill="${c.ink}" d="M-7 1v-10h2v-5h1v-3h-3v-12h2v2h2v2h7v-2h2v-2h2v11H6v2H4v2h2v6h2v9Z"/>`);
  p.rect(-7, -15, 13, 2, c.coach[2]);
  p.rect(-10, -13, 5, 2, c.coach[2]);
  p.rect(-13, -12, 4, 2, c.coach[2]);
  p.rect(7, -24, 1, 5, c.edge);
  p.rect(6, -7, 1, 6, c.edge);
  p.rect(1, -25, 3, 1, c.trim);
  p.add('</g>');
}

export function foreground(c, snow) {
  const p = new Pixels();
  p.add('<defs>');
  pine(p, 'fir', 719, c.tree, snow);
  pine(p, 'spruce', 461, [c.tree[1], c.tree[2], c.snow[1]], snow);
  p.add('</defs>');
  for (const [x, y, k] of [[26, 206, 1.34], [50, 224, .86], [526, 227, .94], [553, 202, 1.43]]) {
    p.add(`<use href="#spruce" transform="translate(${x} ${y}) scale(${k})"/>`);
  }
  for (const [x, y, k] of [[1, 212, 2.07], [24, 228, 1.17], [493, 246, .89], [516, 235, .9], [545, 228, 1.22], [570, 215, 1.99]]) {
    p.add(`<use href="#fir" transform="translate(${x} ${y}) scale(${k})"/>`);
  }
  lamp(p, c);
  const random = randomSequence(45);
  const edge = Array.from({ length: width }, (_, x) =>
    Math.min(height, Math.floor(194 + Math.min(x, width - x) * .14 + random() * 5)));
  p.ridge(edge, height, c.tree[1]);
  p.ridge(edge.map(v => Math.min(height, v + 3)), height, c.tree[0]);
  p.rect(20, 201, 113, 4, c.trim);
  p.rect(20, 201, 113, 1, snow ? c.snow[0] : c.edge);
  for (const x of [35, 75, 117]) p.rect(x, 205, 5, 11, c.ink);
  cat(p, c);
  for (let i = 0; i < 40; i++) {
    const x = Math.floor(random() * 180);
    p.rect(x % 2 ? x : 575 - x, edge[x] - 1, 2, 2, snow ? c.snow[0] : c.coach[2]);
  }
  return p.toString();
}
