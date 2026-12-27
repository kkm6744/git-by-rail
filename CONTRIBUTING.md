# A new route

Good first contributions include a palette, a small landscape detail, a translation or a regression test. Open an issue with a sketch if you want feedback before coding. Use invented activity in screenshots.

## Run locally

Node.js 20+ runs the CLI, tests and offline build. The studio is a static site.

```sh
node --test
node tools/offline.mjs
python3 -m http.server 8000 --bind 127.0.0.1 --directory docs
```

Open [the local studio](http://127.0.0.1:8000) or double-click `dist/git-by-rail.html`.

## How it fits together

- `docs/src/calendar.mjs` returns 364 integer light levels, oldest first. Input dates are calendar days. Keep raw HTML and dates out of the renderer.
- `docs/src/render.mjs` assembles SVG from primitives on a 576 × 216 grid. The optional strip adds 59 rows. A loop moves four trains through a 4,872-unit cycle. Keep the first frame useful with animations disabled.
- Each train has 13 carriages. Week indexes are zero-based internally. The first day sits nearest the engine. The same week position drives the studio and the strip.
- The CLI, web studio and composite action use one renderer. Keep its output deterministic and self-contained. Do not add external images, fonts, scripts or analytics.

For a palette, edit `palettes.mjs`, add the picker entry in `studio.mjs`, add a name in `language.mjs` and document the option. Run `node tools/examples.mjs` to refresh generated media. Review the diff before committing.

## Check a change

Run `node --test` and rebuild the offline editor. Check the narrow layout, both languages, playback, week selection and a downloaded image. Try an invalid date, then a valid one. A failed import should leave the previous train intact.

If you find a data handling issue, describe it with a small synthetic example. Please keep personal histories and access tokens out of issues and pull requests.

To check PNG exports with Chrome installed, run `npm install --no-save --package-lock=false playwright-core@1.66.1` and `node tools/check-frame.mjs` after the offline build. The check reads the pixels under weeks 1, 35 and 52 in the downloaded frames.
