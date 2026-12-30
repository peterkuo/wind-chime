# Iron Wind Chime

A quiet cast-iron wind chime (*Nambu Tekki furin*) and plain washi paper slip (*tanzaku*) for phones, tablets, and desktop browsers.

**Live app:** https://peterkuo.github.io/wind-chime/
**All apps directory:** https://peterkuo.github.io/webApps/

## What it does

- **Synthesized iron overtones (zero audio files).** WebAudio generates inharmonic cast-iron bell partials with subtle beating shimmer, velocity-sensitive clapper strike, and three selectable voices (*Nambu Clear*, *Deep Bell*, *High Crisp*) under **?**.
- **Coupled pendulum & slip physics.** Tap or flick the bell left and right, or toggle **Breeze** for gentle, intermittent natural gusts. Motion pauses cleanly when hidden and honors `prefers-reduced-motion`.
- **Private URL-hash greetings.** Open **Write slip** to pick one of six low-saturation washi paper colors and optionally enter a short note (up to 60 characters). Everything is encoded strictly in the `#` fragment—never uploaded, never stored in query parameters, and never sent to analytics.
- **One-hand serene opening.** Recipients open the link directly to a swaying chime. Tapping the bell or letting a breeze pass rings the iron chime and smoothly rotates the slip to reveal the note. Text on the revealed slip can be selected and copied freely. Leave the note blank for pure listening.
- **Real-world window backdrop & framing.** Import, drag-and-drop, or paste a photo of your own window or room under **? → Background**, adjust chime suspension alignment, scale, and depth-of-field blur, then lock the framing locally on your device.

## URL hash parameters

All optional parameters live after `#` so browsers do not send them to servers:

- `color`: `kinari` (default), `ai`, `yomogi`, `sakura`, `suna`, or `sumi`
- `text`: short UTF-8 note (max 60 characters; trimmed on parse)
- `voice`: `classic` (default), `deep`, or `crisp`

Short aliases `p` (color) and `m` (text) are also accepted. Avoid placing sensitive secrets in shared links, as fragments can remain in clipboard or browser history.

## Privacy and page views

- All audio synthesis and interaction run locally in the browser. Zero external runtime dependencies or CDNs.
- Only language, tone voice, mute preference, and optional local background framing settings are stored locally (`localStorage` + IndexedDB for your local backdrop photo, never uploaded). Received greeting text is not written to `localStorage` or `document.title`.
- On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page views under the fixed path `/wind-chime/` with a fixed title and random cache buster. URL parameters, hash fragments, notes, and user actions are excluded. Local previews, offline launches, and downloaded files skip counting.
- No silent audio or wake-lock loops are used. On phones, a hardware silent switch or switching tabs may mute audio.

## Updates and offline use

Browser tabs check for a new release when opened or reloaded. An installed home-screen app keeps a separate copy and only updates when you open **? → Check for updates and install**. Both modes work offline after loading once.

Use Ctrl+S, ⌘S, or **? → Download offline HTML** to save a standalone single-file copy that never updates itself, even online.

- **iPhone / iPad (Safari):** Tap **Share** → **Add to Home Screen** → **Add**.
- **Android (Chrome):** Open the **⋮** menu → **Install** or **Add to Home screen**, then follow the prompts.

## Languages

Automatic detection uses the browser’s primary language (`navigator.languages[0]` or `navigator.language`) and falls back to English when unsupported. All 18 languages are included (`en`, `zh-TW`, `zh-CN`, `ja`, `ko`, `es`, `pt`, `fr`, `de`, `it`, `ru`, `tr`, `ar`, `hi`, `bn`, `id`, `vi`, `th`).

## Version history

Open **?** and expand **Version history** while online to open or download archived older releases with isolated storage. Releases are archived by `node tools/publish.mjs` using `tools/history.mjs`. Unsafe releases can be excluded in `tools/blocked-versions.json`.

## Development

Use Node.js 22.15+ (or 24+) and Git. Run from the project root:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

Open [the local preview](http://127.0.0.1:4173/). Publish on clean `main` with `node tools/publish.mjs` (or through the sibling `webapp-kit/tools/publish-app.mjs wind-chime --publish --auto-queue`).

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
