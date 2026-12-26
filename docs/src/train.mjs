import { Pixels } from './pixels.mjs';

export const carWidth = 78;
export const trainSpacing = 13 * carWidth + 204;
export const loopWidth = 4 * trainSpacing;
const departure = 301;

function runningGear(p, c) {
  p.add('<g id="wheel">');
  p.disc(0, 0, 5, c.ink);
  p.disc(0, 0, 4, c.edge);
  p.disc(0, 0, 3, c.ink);
  p.rect(-3, 0, 7, 1, c.trim);
  p.rect(0, -3, 1, 7, c.trim);
  p.rect(-1, -1, 3, 3, c.coach[3]);
  p.add('</g><g id="axle">');
  p.rect(0, 0, 15, 5, c.ink);
  for (const x of [3, 11]) {
    p.disc(x, 4, 3, c.ink);
    p.disc(x, 4, 2, c.trim);
    p.rect(x, 4, 1, 1, c.edge);
  }
  p.rect(1, 2, 13, 1, c.trim);
  p.add('</g>');
}

function carriage(p, c) {
  const [shade, body, border, gild] = c.coach;
  p.add('<g id="coach">');
  p.rect(-2, 145, 80, 5, c.ink);
  p.rect(1, 132, 75, 22, c.ink);
  p.rect(3, 130, 71, 3, c.ink);
  p.rect(6, 129, 65, 1, c.ink);
  p.rect(5, 131, 67, 1, c.edge);
  p.rect(3, 132, 71, 2, c.trim);
  for (const x of [16, 43, 58]) {
    p.rect(x, 128, 6, 2, c.ink);
    p.rect(x + 1, 128, 4, 1, c.edge);
  }
  p.rect(3, 135, 71, 17, body);
  p.rect(3, 135, 71, 1, gild);
  p.rect(3, 136, 71, 1, border);
  p.rect(6, 137, 65, 10, shade);
  p.rect(3, 148, 71, 1, gild);
  p.rect(3, 149, 71, 1, border);
  p.rect(3, 152, 71, 1, shade);
  for (const x of [4, 72]) {
    p.rect(x, 137, 1, 9, border);
    p.rect(x, 150, 1, 2, gild);
  }
  for (let x = 7; x < 70; x += 9) {
    p.rect(x, 137, 8, 9, c.ink);
    p.rect(x, 146, 7, 1, border);
  }
  p.rect(25, 154, 25, 3, c.ink);
  p.rect(28, 154, 18, 1, c.trim);
  p.use('axle', 5, 153);
  p.use('axle', 56, 153);
  p.add('</g>');
  c.lights.forEach((color, n) => {
    p.add(`<g id="lit${n}">`);
    if (n > 2) p.add(`<circle cx="3" cy="3" r="${n === 4 ? 12 : 9}" opacity=".65" fill="url(#halo)"/>`);
    p.rect(0, 0, 7, 7, color);
    if (n) {
      p.rect(0, 0, 7, 1, c.lights[n - 1]);
      p.rect(0, 1, 1, 6, c.lights[n - 1]);
    } else {
      p.rect(0, 0, 7, 1, c.trim);
    }
    p.add('</g>');
  });
}

function locomotive(p, c) {
  const [, red, copper, gold] = c.coach;
  p.add('<g id="loco">');
  p.rect(-1, 145, 84, 7, c.ink);
  p.rect(1, 149, 80, 2, red);
  p.rect(0, 148, 81, 1, gold);
  p.rect(3, 140, 14, 7, red);
  p.rect(3, 137, 14, 4, c.ink);
  p.rect(6, 135, 7, 4, c.ink);
  p.use('axle', 2, 153);
  // Driver's cab and brass-trimmed roof.
  p.rect(17, 124, 22, 24, c.ink);
  p.rect(19, 129, 18, 18, red);
  p.rect(19, 129, 18, 1, copper);
  for (const x of [20, 29]) {
    p.rect(x, 131, 7, 10, c.ink);
    p.rect(x + 1, 132, 5, 7, c.lights[3]);
    p.rect(x + 1, 132, 5, 2, c.lights[2]);
  }
  p.rect(21, 143, 14, 1, copper);
  p.rect(14, 124, 28, 4, c.ink);
  p.rect(16, 123, 24, 1, c.ink);
  p.rect(15, 125, 26, 1, gold);
  // Boiler, safety valves, piping, chimney and pilot.
  p.rect(39, 131, 37, 17, c.ink);
  p.rect(42, 130, 29, 1, c.ink);
  p.rect(40, 133, 32, 4, c.trim);
  p.rect(40, 133, 32, 1, c.edge);
  p.rect(41, 142, 30, 2, red);
  p.rect(41, 142, 30, 1, copper);
  for (const x of [43, 56, 69]) {
    p.rect(x, 131, 2, 15, red);
    p.rect(x, 131, 1, 12, gold);
  }
  for (const x of [45, 55]) {
    p.rect(x, 125, 7, 6, c.ink);
    p.rect(x + 1, 124, 5, 1, c.ink);
    p.rect(x, 126, 7, 1, gold);
  }
  p.rect(66, 119, 9, 15, c.ink);
  p.rect(65, 119, 11, 6, c.ink);
  p.rect(64, 117, 13, 5, c.ink);
  p.rect(64, 119, 13, 1, gold);
  p.rect(67, 125, 7, 2, red);
  p.rect(75, 136, 5, 9, c.ink);
  p.rect(79, 137, 2, 6, c.lights[4]);
  p.add(`<path fill="${c.lights[3]}" opacity=".2" d="M81 137l48-10v26l-48-10z"/>
    <circle cx="81" cy="140" r="11" fill="url(#halo)"/>`);
  p.rect(80, 138, 2, 4, '#fffdd9');
  p.add(`<path fill="${c.ink}" d="M76 150h6l8 10H76Z"/><path fill="${red}" d="M80 151h2l6 8H77v-2h7z"/>`);
  p.use('axle', 60, 153);
  for (const x of [24, 36, 48, 60]) p.use('wheel', x, 155);
  p.add('</g>');
}

function steam(p, c) {
  p.add('<g id="smoke">');
  for (const [x, y, r] of [[-6, 0, 5], [4, -1, 5], [0, -3, 6], [9, 1, 3], [-10, 2, 3]]) {
    p.disc(x, y, r, c.sun);
  }
  p.add('</g>');
}

function plume(p) {
  p.add('<g transform="translate(70 115)">');
  for (let i = 0; i < 13; i++) {
    const t = i / 13;
    const x = Math.round(-155 * t);
    const y = Math.round(-35 * Math.sqrt(t));
    p.add(`<g opacity="${(1 - t).toFixed(2)}" transform="translate(${x} ${y}) scale(${(.25 + t * 1.8).toFixed(2)})" style="animation-delay:-${(t * 3).toFixed(2)}s" class="steam"><use href="#smoke"/></g>`);
  }
  p.add('</g>');
}

function weeks(p, levels, index) {
  p.add(`<g id="cars${index}">`);
  for (let car = 0; car < 13; car++) {
    const week = index * 13 + car;
    p.add(`<g data-week="${week + 1}" transform="translate(${-(car + 1) * carWidth} 0)">`);
    p.use('coach', 0, 0);
    for (let day = 0; day < 7; day++) {
      p.use('lit' + levels[week * 7 + day], 62 - day * 9, 138);
    }
    p.add('</g>');
  }
  p.add('</g>');
}

export function weekPosition(week) {
  return Math.floor(week / 13) * trainSpacing + ((week % 13) + .5) * carWidth - departure + 288;
}

export function railway(c, levels) {
  const p = new Pixels();
  p.add('<defs>');
  runningGear(p, c);
  carriage(p, c);
  locomotive(p, c);
  steam(p, c);
  for (let i = 0; i < 4; i++) weeks(p, levels, i);
  p.add('</defs>');
  // Only the last coach and the next departure cross the edges of the loop.
  p.add(`<g transform="translate(${departure} 0)"><g class="journey">`);
  p.use('cars3', trainSpacing, 0);
  for (let i = 0; i <= 4; i++) {
    p.add(`<g transform="translate(${-i * trainSpacing} 0)">`);
    p.use('cars' + (i % 4), 0, 0);
    p.use('loco', 0, 0);
    p.add(`<path class="rod" fill="${c.coach[3]}" d="M24 154h36v2H24z"/>`);
    plume(p);
    p.add('</g>');
  }
  p.add('</g></g>');
  return p.toString();
}
