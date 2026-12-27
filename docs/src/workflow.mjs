import { palettes } from './palettes.mjs';
import { durations } from './render.mjs';

export function workflow(theme, speed, strip = false) {
  if (typeof theme !== 'string' || typeof speed !== 'string' ||
      !Object.hasOwn(palettes, theme) || !Object.hasOwn(durations, speed)) {
    throw new Error('Unknown style.');
  }
  return `name: Git by Rail
on:
  workflow_dispatch:
  schedule:
    - cron: '17 4 * * *'

permissions:
  contents: write

jobs:
  train:
    runs-on: ubuntu-latest
    timeout-minutes: 5
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - uses: kkm6744/git-by-rail@ddf1dc08471c3789b8ab2f34fe4eb7ee414034b1 # v1.1.0
        with:
          theme: ${theme}
          speed: ${speed}
          strip: '${Boolean(strip)}'
      - name: Update the picture if it changed
        run: |
          git config user.name 'github-actions[bot]'
          git config user.email '41898282+github-actions[bot]@users.noreply.github.com'
          git add -- git-by-rail.svg
          if ! git diff --cached --quiet -- git-by-rail.svg; then
            git commit -m "Update Git by Rail" -- git-by-rail.svg
            git push
          fi
`;
}

export const markdown = '[![My year by rail](./git-by-rail.svg)](https://kkm6744.github.io/git-by-rail/)';
