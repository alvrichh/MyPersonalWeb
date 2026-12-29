# Portfolio tour video

Records a 60-second, 1920×1080 tour of https://alvrich.vercel.app with music, for LinkedIn or Instagram.

```bash
scripts/video/render.sh      # writes .cache/video/portfolio-tour.mp4
```

Needs Playwright with Chromium (`npm i -D playwright && npx playwright install chromium`, or set
`CHROMIUM_PATH`), Python 3 with NumPy, and ffmpeg. Everything it writes goes to `.cache/video/`,
which is git-ignored. `SITE` records another deployment; `OUT` changes the output folder.

## What it shows

1. The site in light mode and Spanish; the cursor switches to dark, the Disco accent and English.
2. The cursor hovers the three hero buttons.
3. Zoom on the header avatar: its first two bubble lines ("Hi!", "How you doing?").
4. Scroll to the bottom, slower from the third project on, with a pause on the GitHub contributions.
5. Experience → "My calendar", paging back from this year three years, then back home.
6. Work → "News", scrolling through the reading list, then back home.
7. A click on the avatar ("Hey! That tickles.") glides to the top; the video ends zooming into the portrait as it fades out.

## How it works

- `record.mjs` drives Chromium with a drawn cursor. Short moments are captured with the DevTools
  screencast; long scrolls are captured one screenshot per video frame, with the page's animations
  (the Disco colour cycle) advanced exactly 1/30 s per frame, so colours keep their real pace.
  Page loads are marked `cut` and dropped.
- `build.cjs` gives each part its on-screen length (`TARGET`) and writes the ffmpeg concat list.
  `FINAL` stretches the last zoom so the whole lands on 60 s; the render trims to exactly 60 s.
- `music.py` synthesises an original 124 BPM track (A minor, rolling 16th bass, sidechained pads,
  a riser into a fuller section at about 16 s), so there are no rights to clear.

The avatar's lines come from `src/i18n/bubble.json`: before the last click the recorder pokes the
avatar off camera until it shows "Oh, and try clicking my photo.", so the click lands on
"Hey! That tickles.". If those lines change, update that check in `record.mjs`.

## Vertical version (1080×1920)

For Reels, TikTok, Shorts or a LinkedIn post on a phone: the same 60 seconds and the same music, on the
site's phone layout.

```bash
scripts/video/render-vertical.sh      # writes .cache/video/portfolio-tour-vertical.mp4
```

It records a local build (`npm run build`, served with `vite preview`), because the live site's
security checkpoint turns an automated browser away; set `SITE` to record another address.

What it shows, with a drawn fingertip instead of a cursor:

1. The site in light mode and Spanish. A tap on the portrait (ripples), the Disco accent, another tap
   (confetti), then English.
2. The phone menu: its sections, and dark mode at its foot.
3. Scroll to the bottom: a stop at Experience, slowly through the first projects, a stop on the
   GitHub contributions.
4. Menu → Life: the calendar, paged back three years.
5. Work → "News": the reading list.
6. Back home, up to the top; a last tap on the portrait and the video ends zooming into it.

How `record-vertical.mjs` differs from the wide recorder:

- The viewport is 432×768 at 2.5× (1080×1920 pixels). The DevTools screencast only gives CSS pixels,
  so every frame is a screenshot, and Chromium is started with `--force-device-scale-factor` so a
  screenshot is not rendered a second time.
- A full-size screenshot takes a few tenths of a second, so the page runs in slow motion (`SLOW`,
  15 by default: animations through the DevTools playback rate, timers through a wrapped
  `setTimeout`) and exactly one screenshot is taken per slot. Each screenshot is one video frame, so
  the lengths are set in the recorder itself (no `build.cjs`). A run takes about 20 minutes; it
  prints how many frames came late (a few are fine; many means `SLOW` should be higher).
- The last zoom runs four times slower still: zoomed in, the portrait's glow takes over a second to
  draw for each frame.
- Page loads happen off camera at real speed. To try a change, `UNTIL=<part>` stops after that
  part, and `FROM=to-news` or `FROM=up` records again from that part on, keeping the earlier frames.
