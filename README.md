<div align="center">

# Git by Rail

**Turn your GitHub contributions into a tiny pixel train.**

52 carriages · 364 windows · One animated SVG

[**Make your train**](https://kkm6744.github.io/git-by-rail/) · [Daily GitHub Action](#daily-github-action) · [Offline editor](https://github.com/kkm6744/git-by-rail/releases/latest/download/git-by-rail.html) · [简体中文](README.zh-CN.md)

[![Sample rail ticket with a steam train, 227 active days and a 17-day streak](media/ticket.svg)](https://kkm6744.github.io/git-by-rail/?theme=aurora&speed=fast&strip=1)

</div>

Every carriage holds a week. Each window is a day. The busier the day, the brighter the light. Look for the little cat waiting at the bridge.

**[Print your 52-week ticket](https://kkm6744.github.io/git-by-rail/?theme=aurora&strip=1)** · Choose **Animated ticket SVG** for a train that moves in sync with your calendar. To freeze a favorite week on the bridge, select the week and choose **Ticket PNG**.

**Send a friend a train.** [Try a fast ride under the northern lights](https://kkm6744.github.io/git-by-rail/?theme=aurora&speed=fast&strip=1), pick a landscape and choose **Share demo**. The link carries only the scenery, speed and calendar setting. Your friend sees sample data, even after you import a real calendar.

**Save a still.** [Try the snowy bridge](https://kkm6744.github.io/git-by-rail/?theme=aurora&strip=1), pick a week in the timetable, then click **PNG**. The train stops with that week on the bridge. You can change the scenery without losing your place. **Download SVG** still gives you the whole ride.

## Take it for a ride

1. [Open the studio](https://kkm6744.github.io/git-by-rail/). Try a landscape or jump to any week in the timetable.
2. Choose **Import activity**. Paste the output of `git log --format=%as` from a local repo, or bring a saved GitHub contribution calendar.
3. Click **Download SVG**, put `git-by-rail.svg` next to your README and add this line.

```md
[![My year by rail](./git-by-rail.svg)](https://kkm6744.github.io/git-by-rail/)
```

The editor runs in your browser. You can also download the [single HTML file](https://github.com/kkm6744/git-by-rail/releases/latest/download/git-by-rail.html), double-click it and work offline. The SVG plays on its own, with no JavaScript, external fonts or image server.

| [Alpine](https://kkm6744.github.io/git-by-rail/?theme=alpine) | [Ember](https://kkm6744.github.io/git-by-rail/?theme=ember) |
| --- | --- |
| [![Red train in a sunny alpine valley](media/alpine.svg)](https://kkm6744.github.io/git-by-rail/?theme=alpine) | [![Teal train at sunset](media/ember.svg)](https://kkm6744.github.io/git-by-rail/?theme=ember) |

### Want to see the whole year?

Switch on **Calendar**. The pointer follows the carriage at the center of the bridge. Pick a column in the studio to pause on that week.

[![Aurora with a synchronized 52-week activity strip](media/aurora.svg)](https://kkm6744.github.io/git-by-rail/?theme=aurora&strip=1)

## Daily GitHub Action

For a profile that updates itself, [pick a theme and get the workflow](https://kkm6744.github.io/git-by-rail/#readme) or copy [rail.yml](rail.yml) to `.github/workflows/rail.yml` in your **profile repository** (the public repo named after your username). Check the ticket option in the editor or set `ticket` to `'true'` in the workflow. Tickets always include the calendar. Leave it off for the original train and use `strip` to toggle the calendar.

Run **Actions → Git by Rail → Run workflow** once. When `git-by-rail.svg` appears, embed it with the Markdown above. The example checks daily at 04:17 UTC and commits only when the file changes. It requires Actions and permission to push to the default branch. No personal access token is needed.

Already have a workflow? Add this step to an Ubuntu job with Node.js 20+ after checkout.

```yaml
- uses: kkm6744/git-by-rail@9d053292f39f5fb6c8e630bf539e7950bc462299 # ticket renderer
  with:
    theme: aurora
    speed: normal
    ticket: 'true'
```

The action writes `git-by-rail.svg` in the workspace. Your workflow decides how to publish it. It defaults to the repository owner's public user calendar. Set `username` to a GitHub login for a different user or an organization-owned repository.

## Command line

Node.js 20+ is enough. No package installation or build step.

```sh
git clone https://github.com/kkm6744/git-by-rail.git
cd git-by-rail
node cli.mjs --demo > demo.svg
node cli.mjs --user octocat --theme ember --strip > profile.svg
node cli.mjs --demo --theme aurora --ticket > ticket.svg
```

For local history, pipe only the author dates. To revisit a past year, add `--end 2025-12-31`.

```sh
git -C /path/to/repo log --format=%as | node cli.mjs --stdin --theme alpine > local.svg
```

| Option | Choices |
| --- | --- |
| Choose one source | `--demo`, `--user LOGIN`, `--stdin` for dates, `--calendar` for HTML on stdin |
| `--theme` | `midnight` (default), `alpine`, `ember`, `aurora` |
| `--speed` | `slow` (120 s), `normal` (80 s), `fast` (52 s) per loop |
| `--strip` | Add the year and a moving pointer below the bridge |
| `--ticket` | Add the date range, animated calendar, active days, best streak and active weeks |
| `--still` | Export the opening frame. Combine with `--strip` to keep all 52 weeks visible. |

### What the lights mean

- Four trains of 13 carriages cross the bridge in chronological order. The first day of a week is the window closest to the engine. The strip reads top to bottom, then left to right.
- GitHub mode uses the latest 364 consecutive days of the [public contribution calendar](https://github.com/users/octocat/contributions), including its five light levels. The HTML format may change. The CLI rejects incomplete pages. A year with zero activity is valid.
- Git mode reads one `YYYY-MM-DD` per commit. The window ends today (UTC) unless you choose another date. Dark means zero. Positive counts are scaled with `ceil(4 × log(1 + count) / log(1 + peak))`. Git dates and profile contributions measure different things.
- All examples in this README use a repeatable fictional year. Reduced-motion settings show the opening frame.

**Privacy.** The editor processes imports in memory. Opening a profile calendar takes you to GitHub. The CLI and Action request that page without credentials only in profile mode. Tickets include the start and end dates and summary counts. All exports encode daily activity levels and can reveal patterns. They omit logins, commit messages and repository names. Share only what you mean to show.

## Build a new route

The scenery lives in [docs/src](docs/src). Start with [palettes.mjs](docs/src/palettes.mjs) for colors or [train.mjs](docs/src/train.mjs) for rolling stock. See [contributing](CONTRIBUTING.md) for the rendering contract and tests.

```sh
node --test
node tools/offline.mjs
```

[MIT](LICENSE) · [Download the four-scene GIF](https://github.com/kkm6744/git-by-rail/releases/latest/download/rail-tour.gif) · [Suggest a landscape](https://github.com/kkm6744/git-by-rail/issues/new?title=Landscape%20idea)
