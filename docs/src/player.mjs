import { drawTicket } from './ticket.mjs';
import { durations, render } from './render.mjs';
import { loopWidth, weekPosition } from './train.mjs';

function clock(seconds) {
  const whole = Math.floor(seconds);
  return Math.floor(whole / 60) + ':' + String(whole % 60).padStart(2, '0');
}

export class Player {
  #panel;
  #seek;
  #toggle;
  #strings;
  #journey;
  #frame;
  #animations = [];
  #seconds = 0;
  #playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;

  constructor(panel, strings) {
    this.#panel = panel;
    this.#strings = strings;
    this.#seek = panel.querySelector('#seek');
    this.#toggle = panel.querySelector('#toggle');
    this.#toggle.onclick = () => this.#setPlaying(!this.#playing);
    this.#seek.oninput = () => this.#jump(this.#seek.valueAsNumber / 1000);
    panel.querySelector('#reset').onclick = () => this.#jump(0);
    panel.querySelector('#expandView').onclick = () => this.#expand();
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') panel.classList.remove('expanded');
    });
  }

  show(levels, options, restart = false) {
    const progress = !restart && this.#journey ? this.#progress() : 0;
    this.#seconds = durations[options.speed];
    this.#panel.querySelector('#duration').textContent = clock(this.#seconds);
    const picture = this.#panel.querySelector('#picture');
    // The exported SVG respects system preferences. In the editor the Play button can override them.
    const image = render(levels, options).replace('(prefers-reduced-motion:no-preference)', 'all');
    picture.innerHTML = image;
    this.#animations = picture.getAnimations({ subtree: true });
    this.#journey = this.#animations.find(a => a.animationName === 'travel');
    this.#jump(progress);
    this.#setPlaying(this.#playing);
  }

  async snapshot(ticket) {
    const source = this.#panel.querySelector('#picture svg');
    const still = source.cloneNode(true);
    // A newly decoded animated SVG would start from the first carriage.
    const copies = still.querySelectorAll('[class]');
    source.querySelectorAll('[class]').forEach((node, i) => {
      const style = getComputedStyle(node);
      if (style.animationName === 'none') return;
      const copy = copies[i];
      copy.style.opacity = style.opacity;
      copy.style.transform = style.transform;
      copy.style.transformOrigin = style.transformOrigin;
    });
    still.querySelector('style')?.remove();
    const xml = new XMLSerializer().serializeToString(still);
    const url = URL.createObjectURL(new Blob([xml], { type: 'image/svg+xml' }));
    try {
      const image = new Image();
      image.src = url;
      await image.decode();
      const canvas = document.createElement('canvas');
      if (ticket) {
        drawTicket(canvas, image, ticket);
      } else {
        canvas.width = image.naturalWidth;
        canvas.height = image.naturalHeight;
        canvas.getContext('2d').drawImage(image, 0, 0);
      }
      return await new Promise((resolve, reject) => {
        canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('PNG unavailable')), 'image/png');
      });
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  centerWeek(index) {
    this.#setPlaying(false);
    this.#jump(weekPosition(index) / loopWidth);
  }

  label() {
    const id = this.#playing ? 'pause' : 'play';
    this.#toggle.querySelector('use').setAttribute('href', '#' + id);
    this.#toggle.setAttribute('aria-label', this.#strings(id));
    this.#toggle.title = this.#strings(id);
  }

  #progress() {
    return ((this.#journey?.currentTime ?? 0) / 1000 / this.#seconds) % 1;
  }

  #jump(progress) {
    const ms = Math.min(progress, .99999) * this.#seconds * 1000;
    for (const animation of this.#animations) animation.currentTime = ms;
    this.#update();
  }

  #update() {
    cancelAnimationFrame(this.#frame);
    const value = this.#progress();
    this.#seek.value = Math.round(value * 1000);
    this.#seek.style.setProperty('--progress', (value * 100) + '%');
    const time = clock(this.#seconds * value);
    this.#panel.querySelector('#time').textContent = time;
    this.#seek.setAttribute('aria-valuetext', time);
    if (this.#playing) this.#frame = requestAnimationFrame(() => this.#update());
  }

  #setPlaying(playing) {
    this.#playing = playing;
    for (const animation of this.#animations) playing ? animation.play() : animation.pause();
    this.label();
    this.#update();
  }

  async #expand() {
    if (document.fullscreenElement) return document.exitFullscreen();
    if (document.fullscreenEnabled) {
      try {
        await this.#panel.requestFullscreen();
        return;
      } catch { /* The host can disallow fullscreen. */ }
    }
    this.#panel.classList.toggle('expanded');
  }
}
