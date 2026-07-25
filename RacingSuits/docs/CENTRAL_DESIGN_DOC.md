# Central Design Doc Reference

`src/config/central-design-doc.js` is the only file you need to edit for scene layout, transforms, UI behavior, input profile, and leaderboard settings.

## Transform Fields

Every transform is provided with the same shape:

```js
transform: {
  position: { x: 0, y: 0, z: 0 },
  scale: { x: 0, y: 0, z: 0 },
  rotate: { x: 0, y: 0, z: 0 },
}
```

- `position` is in pixels.
- `scale` is multiplier values. The engine treats `0` as a placeholder and renders at `1` until you set a real value.
- `rotate.z` is degrees.

## Sections To Edit

- `project`: name and high-level description.
- `mobileRules`: orientation, touch target, safe-area padding.
- `world`: world dimensions and background color.
- `assets`: preload list of image ids and file paths.
- `introSequence`: intro timeline (banner zoom, traffic lights, audio cues, fade).
- `screens.selectRacer`: post-intro selector screen (title, video circle, 4 cards).
- `scenes`: each scene and all gameplay entities.
- `ui.bottomMenu`: fixed bottom menu template and button actions.
- `ui.leaderboardPanel`: leaderboard visibility/layout behavior.
- `ui.playerInputPanel`: player-name input settings.
- `input`: tap and virtual joystick templates.
- `leaderboard`: provider and endpoint settings.

## Bottom Menu Actions

Default actions in the template:

- `scene_main_menu`: switches to that scene id.
- `scene_race`: switches to that scene id.
- `toggle_leaderboard`: toggles leaderboard panel.
- `submit_score`: posts current score for current player name.

If you add more button actions, wire them in `src/engine/game-engine.js`.

## Intro Sequence Controls

All intro timing/audio is controlled in `introSequence`:

- `bannerImagePath`: banner shown during final zoom stage.
- `bannerScreen.backgroundLayer.imagePath`: optional separate background layer for banner phase.
- `trafficLightRevealMs`: how quickly lights rise from darkness.
- `trafficLightRedStages`: red-light sequence stages (default `[2, 4]`).
- `trafficLightStepMs`: step timing for red-light buildup.
- `trafficLightGreenHoldMs`: hold time after green.
- `audioCues`: beep/beep/long-beep settings.
- `bannerZoomMs`, `sequenceFadeOutMs`: intro timing.

Select screen media controls:

- `screens.selectRacer.overlayVideoCircle.videoPath`: MP4 shown in circular overlay above cards.
- `screens.selectRacer.cards[0-3].imagePath`: four racer card images.
- `screens.selectRacer.anteSystem`: ante panel configuration.
- `screens.selectRacer.anteSystem.betValues`: available bet options for ante slider.
- `screens.selectRacer.anteSystem.slider`: slider transform/settings.
- `screens.selectRacer.userProfile.chips`: top profile chip count.
- `screens.selectRacer.raceButtonLabel`: bottom race button text.

Default media roots in this project:

- Images: `assets/images/`
- Videos: `assets/videos/`

Default landing screen after intro is `screens.selectRacer`.

## Mobile Orientation

`mobileRules.orientation` supports:

- `"auto"`: UI rotates with the device.
- `"portrait"`: portrait target.
- `"landscape"`: landscape target.

When orientation is not `auto`, mismatch is tracked at runtime for rule enforcement.
