import { palettes } from './palettes.mjs';
import { durations } from './render.mjs';

export function demoOptions(query) {
  const theme = query.get('theme');
  const speed = query.get('speed');
  return {
    theme: Object.hasOwn(palettes, theme) ? theme : 'midnight',
    speed: Object.hasOwn(durations, speed) ? speed : 'normal',
    strip: query.get('strip') === '1'
  };
}

// Start from the public URL, even when the editor runs from a local file.
export function demoLink({ theme, speed, strip }) {
  const url = new URL('https://kkm6744.github.io/git-by-rail/');
  if (typeof theme === 'string' && Object.hasOwn(palettes, theme)) url.searchParams.set('theme', theme);
  if (typeof speed === 'string' && Object.hasOwn(durations, speed) && speed !== 'normal') {
    url.searchParams.set('speed', speed);
  }
  if (strip === true) url.searchParams.set('strip', '1');
  return url.href;
}
