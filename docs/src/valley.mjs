import { Pixels, width, height, gradient } from './pixels.mjs';
import { randomSequence } from './calendar.mjs';

const shore = 119;

function profile(stops, seed, noise) {
  const random = randomSequence(seed);
  const result = [];
  let jitter = 0;
  for (let i = 1; i < stops.length; i++) {
    const [x, y] = stops[i - 1];
    const [end, next] = stops[i];
    for (let j = x; j < end; j++) {
      jitter = jitter * .68 + noise * (random() - .5);
      result.push(Math.round(y + (next - y) * (j - x) / (end - x) + jitter));
    }
  }
  return result;
}

function mountains(p, c) {
  const far = profile([[0, 59], [74, 96], [139, 67], [193, 94], [260, 64], [309, 90],
    [341, 77], [365, 86], [397, 79], [434, 93], [505, 67], [width, 75]], 9, 3.5);
  p.ridge(far, shore, c.peaks[0]);
  const peaks = [[0, 71], [55, 91], [86, 71], [98, 75], [115, 64], [153, 80], [194, 52],
    [210, 47], [226, 33], [235, 37], [242, 48], [249, 47], [286, 73], [295, 72],
    [329, 89], [340, 86], [385, 105], [450, 86], [493, 90], [532, 58], [width, 67]];
  const ridge = profile(peaks, 254, 2.3);
  p.ridge(ridge, shore, c.peaks[1]);

  // Facets are broken into columns so that the snow follows the rock edges.
  const random = randomSequence(731);
  const faces = [[], [], [], []];
  for (let x = 0; x < width; x++) {
    const y = ridge[x];
    const slope = Math.sin(x / 4) * 5 + Math.sin(x / 1.9) * 2 + (random() - .5) * 5;
    const crest = Math.min(shore, Math.round(69 + slope - Math.abs(226 - x) * .06));
    const lit = (x > 225 && x < 271) || (x > 194 && x < 200)
      || (x > 115 && x < 136) || (x > 530 && x < 565);
    const boundary = x < 225 ? 34 + (225 - x) * 1.7 : 39 + (x - 225) * 1.35;
    const end = Math.min(shore, Math.round(Math.max(y, boundary + slope)));
    if (y < crest) {
      faces[lit ? 1 : 0].push([x, y, crest - y]);
      faces[lit ? 2 : 1].push([x, y, Math.min(crest - y, Math.max(1, end - y))]);
    }
    if (x > 180 && x < 320 && end < 99) {
      const a = Math.max(end, crest - 4, y);
      faces[3].push([x, a, Math.round((101 - a) * .76)]);
    }
  }
  for (let i = 0; i < faces.length; i++) {
    for (const [x, y, h] of faces[i]) p.rect(x, y, 1, h, [c.snow[2], c.snow[1], c.snow[0], c.peaks[2]][i]);
  }
  p.add(`<g fill="${c.peaks[1]}"><path d="M221 48l-11 28-29 18 24-24zM231 54l19 25 11 4-19-22zM192 67l-6 15-17 6z"/></g>`);
  const foot = profile([[0, 77], [93, 93], [115, 86], [168, 101], [231, 82],
    [248, 86], [287, 98], [310, 95], [364, 110], [397, 107], [430, 111],
    [518, 82], [width, 84]], 332, 2);
  p.ridge(foot, shore, c.peaks[2]);
  p.add(`<defs>${gradient('mist', [c.glow + '00', c.glow + '66'])}</defs>`);
  p.rect(0, 77, width, 43, 'url(#mist)');
}

function lake(p, c) {
  const random = randomSequence(7345);
  p.add(`<defs>${gradient('water', c.lake)}</defs>`);
  p.rect(0, shore, width, height - shore, 'url(#water)');
  for (let i = 0; i < 3; i++) {
    p.add(`<g class="wave${i}" opacity=".5">`);
    for (let j = 0; j < 73; j++) {
      const x = Math.floor(random() * width);
      const y = shore + Math.floor(random() * (height - shore));
      p.rect(x, y, Math.floor(random() * 15) + 2, 1, c.lake[i]);
    }
    for (let j = 0; j < 50; j++) {
      const y = Math.floor(random() * 94);
      const x = 410 + Math.floor((random() - .5) * (36 + y));
      p.rect(x, shore + y, Math.ceil(random() * 15), 1, i === 0 ? c.glow : c.sun);
    }
    p.add('</g>');
  }
}

function town(p, c, snowy) {
  const random = randomSequence(854);
  const bank = profile([[0, 79], [62, 81], [98, 95], [112, 94], [183, 115],
    [263, 123], [380, 124], [459, 116], [505, 94], [width, 85]], 83, 2);
  p.ridge(bank, 124, c.far);
  for (let i = 0; i < width; i += 4) {
    const h = Math.round(2 + random() * 11);
    if (bank[i] > 116) continue;
    p.add(`<path fill="${c.far}" d="M${i - 4} ${bank[i] + 2}l4 -${h} 4 ${h}Z"/>`);
  }
  p.add(`<defs><g id="house"><path fill="${c.peaks[3]}" d="M0 0v-6l4-4 5 4v6z"/>
    <path fill="${c.edge}" d="M5 -6h4v6H5z"/><path fill="${c.lights[3]}" d="M2 -5h2v2H2zM6 -4h1v2H6z"/>
    <path fill="${snowy ? c.snow[1] : c.trim}" d="M-1 -6l5-5 6 5v1l-6-4-5 4z"/></g></defs>`);
  for (const [start, count, floor] of [[89, 11, 116], [136, 12, 120], [440, 9, 119], [473, 9, 113]]) {
    for (let j = 0; j < count; j++) {
      const x = start + j * 8;
      p.use('house', x, floor - Math.floor(random() * 5));
      p.rect(x + 1, 125 + Math.floor(random() * 3), 5, 1, c.glow);
      p.rect(x + 3, 129 + Math.floor(random() * 4), 2, 1, c.lights[3]);
    }
  }
  p.ridge(bank.map(y => Math.min(124, y + 14)), 125, c.peaks[3]);
  p.rect(70, 120, 184, 2, c.peaks[3]);
  p.rect(440, 119, 127, 2, c.peaks[3]);
  // A solitary lantern tower marks the far shoreline.
  p.add(`<g transform="translate(481 109)"><path fill="${c.ink}" d="M-6 0l2-25h-1v-3h1v-7l4-5 5 5v7h1v3H5L7 0Z"/>
    <path fill="${c.snow[1]}" d="M-4 0l2-25h5L5 0Z"/><path fill="${c.coach[1]}" d="M-3 -16h7v6h-7Z"/>
    <path fill="${c.lights[4]}" d="M-3 -34h3v5h-3zM1 -34h2v5H1z"/>
    <circle class="beacon" cy="-32" r="14" fill="url(#halo)"/></g>`);
  p.add(`<path d="M444 121l29-15 14-1 18-14 48-3 23 10v24z" fill="${c.peaks[3]}"/>`);
}

export function valley(theme, colors) {
  const p = new Pixels();
  mountains(p, colors);
  lake(p, colors);
  town(p, colors, theme === 'aurora');
  return p.toString();
}
