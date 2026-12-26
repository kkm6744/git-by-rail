// Small primitives for a 576 × 216 canvas. Coalesce adjacent fills into one path.
export const width = 576;
export const height = 216;

export class Pixels {
  #parts = [];
  #path = '';
  #color = '';

  rect(x, y, w, h, color) {
    if (w <= 0 || h <= 0) return;
    if (this.#color !== color) this.#flush();
    this.#color = color;
    this.#path += `M${x} ${y}h${w}v${h}H${x}Z`;
  }

  // A solid area below a sampled skyline.
  ridge(y, floor, color, offset = 0) {
    let line = `M${offset} ${floor}V${y[0]}`;
    for (let i = 1; i < y.length; i++) {
      if (y[i] !== y[i - 1]) line += `H${offset + i}v${y[i] - y[i - 1]}`;
    }
    this.add(`<path fill="${color}" d="${line}H${offset + y.length}V${floor}Z"/>`);
  }

  disc(x, y, radius, color) {
    for (let j = -radius; j <= radius; j++) {
      const dx = Math.floor(Math.sqrt((radius + 0.25) ** 2 - j * j));
      this.rect(x - dx, y + j, 2 * dx + 1, 1, color);
    }
  }

  #flush() {
    if (this.#path) this.#parts.push(`<path fill="${this.#color}" d="${this.#path}"/>`);
    this.#path = '';
  }

  add(markup) {
    this.#flush();
    this.#parts.push(markup);
  }

  use(id, x, y, attributes = '') {
    this.add(`<use href="#${id}" x="${x}" y="${y}"${attributes ? ' ' + attributes : ''}/>`);
  }

  toString() {
    this.#flush();
    return this.#parts.join('');
  }
}

export function gradient(name, colors, radial = false) {
  const stops = colors.map((color, i) =>
    `<stop offset="${Math.round(100 * i / (colors.length - 1))}%" stop-color="${color}"/>`);
  const tag = radial ? 'radialGradient' : 'linearGradient';
  return `<${tag} id="${name}"${radial ? '' : ' x2="0" y2="1"'}>${stops.join('')}</${tag}>`;
}
