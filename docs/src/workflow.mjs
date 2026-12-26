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
      - uses: actions/checkout@d23441a48e516b6c34aea4fa41551a30e30af803 # v6
      - uses: kkm6744/git-by-rail@v1.0.0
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
