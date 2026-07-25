# RacingSuits Mobile Engine Scaffold

Modular mobile game-engine starter files for Racing Suits, with:

- Mobile-safe viewport and sizing setup.
- Intro cinematic flow (splash, F1-style lights, slow countdown, GO, banner zoom, fade out).
- Post-intro blank `Select Racer` landing screen.
- Reusable bottom-menu template.
- Scene/entity modular architecture.
- Leaderboard service (local by default, remote-ready).
- Player input panel.
- Central commented design document with editable descriptions and transform placeholders.

## Core Files

- `index.html`: app shell and module boot entry.
- `styles/mobile-game.css`: mobile-safe UI rules and component styles.
- `src/main.js`: bootstraps intro flow and exposes engine launch hook.
- `src/config/central-design-doc.js`: central commented design document.
- `src/engine/game-engine.js`: orchestration loop and module wiring.
- `src/ui/intro-sequence.js`: modular intro timeline renderer.
- `src/ui/select-racer-screen.js`: blank select-racer landing screen.
- `docs/CENTRAL_DESIGN_DOC.md`: quick edit reference.

## How To Run

Serve the folder from a local web server and open `index.html`.

Example:

```powershell
python -m http.server 5173
```

Then open `http://localhost:5173`.

## Intro Flow

Default startup flow:

1. Banner scales up for 3 seconds.
2. F1-style traffic lights (no countdown text).
3. Audio cues: `beep`, `beep`, long `BEEEEPPP` on green.
4. `Select Racer` screen with circular MP4 overlay and 4 racer cards.
5. Overlay video pops in at center, plays once, then pops out.
6. Ante is selected using a slider below racer cards.
7. `RACE` button enables only after racer + ante are selected.

All timing/text/image path settings are in `introSequence` inside `src/config/central-design-doc.js`.

Orientation behavior is controlled by `mobileRules.orientation`:

- `"auto"`: rotates naturally with device orientation (default).
- `"portrait"`: portrait-first (logs mismatch when rotated).
- `"landscape"`: landscape-first (logs mismatch when rotated).

Banner path:

- `introSequence.bannerImagePath` defaults to `./assets/images/racing_suits_banner.png`.
- Place your uploaded banner in `assets/images/`.

Layered media paths:

- Intro banner background image:
  - `introSequence.bannerScreen.backgroundLayer.imagePath`
  - Default: `./assets/images/team2.png`
- Select screen circular MP4 overlay:
  - `screens.selectRacer.overlayVideoCircle.videoPath`
  - Default: `./assets/videos/Team.mp4`
- Ante system config:
  - `screens.selectRacer.anteSystem`
  - Slider settings: `screens.selectRacer.anteSystem.slider`
  - Profile chips: `screens.selectRacer.userProfile.chips`

## Asset Integration

1. Put your asset files in your preferred directory (for example: `assets/images/`).
2. Add each image to `assets` in `src/config/central-design-doc.js` with an `id` and `src`.
3. Set each entity `assetId` in `src/config/central-design-doc.js` to the matching asset `id`.

## Leaderboards

- Default: local storage (`provider: "local-storage"`).
- For online leaderboard:
1. Set `leaderboard.provider` to `"remote"`.
2. Set `leaderboard.apiBaseUrl` and optional `leaderboard.apiKey`.
3. Implement your API endpoints:
   - `POST /submit`
   - `GET /top?limit=10`

## Engine Launch (After Intro)

The app intentionally lands on Select Racer after intro.
When you want to start the existing game-engine prototype from browser console:

```js
window.racingSuitsLaunchGame()
```
