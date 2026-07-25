import { StartLightBeeps } from "../audio/start-light-beeps.js";
import { normalizeTransform, toCssTransform } from "../engine/transform-utils.js";

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function nextAnimationFrame() {
  return new Promise((resolve) => requestAnimationFrame(resolve));
}

function applyTransform(element, transformConfig, positionedAs = "relative") {
  const transform = normalizeTransform(transformConfig);
  const hasOffset = transform.position.x !== 0 || transform.position.y !== 0;
  if (hasOffset) {
    element.style.position = positionedAs;
    element.style.left = `${transform.position.x}px`;
    element.style.top = `${transform.position.y}px`;
  }
  element.style.transform = toCssTransform(transform);
}

function createTrafficLights(lightDefinitions) {
  const lightStrip = document.createElement("div");
  lightStrip.className = "intro-traffic-lights";

  const definitions = Array.isArray(lightDefinitions) && lightDefinitions.length
    ? lightDefinitions
    : Array.from({ length: 5 }).map((_, index) => ({
        id: `intro_light_${index + 1}`,
        transform: {
          position: { x: 0, y: 0, z: 0 },
          scale: { x: 0, y: 0, z: 0 },
          rotate: { x: 0, y: 0, z: 0 },
        },
      }));

  const lights = definitions.map((definition) => {
    const light = document.createElement("span");
    light.className = "intro-traffic-light";
    light.id = definition.id;
    applyTransform(light, definition.transform);
    lightStrip.appendChild(light);
    return light;
  });

  return { lightStrip, lights };
}

export class IntroSequence {
  constructor({ container, config }) {
    this.container = container;
    this.config = config || {};
    this.overlay = null;
    this.trafficLights = [];
    this.startLightBeeps = new StartLightBeeps(this.config.audioCues);
  }

  mount() {
    this.container.replaceChildren();
    this.container.classList.add("is-active");

    const overlay = document.createElement("section");
    overlay.className = "intro-sequence";
    overlay.setAttribute("aria-label", "Game intro sequence");
    applyTransform(overlay, this.config.transform);

    const bannerZoomMs = Number.isFinite(this.config.bannerZoomMs) ? this.config.bannerZoomMs : 3000;
    const sequenceFadeOutMs = Number.isFinite(this.config.sequenceFadeOutMs) ? this.config.sequenceFadeOutMs : 900;
    overlay.style.setProperty("--banner-zoom-ms", `${bannerZoomMs}ms`);
    overlay.style.setProperty("--banner-fade-out-ms", `${sequenceFadeOutMs}ms`);

    const bannerScreen = document.createElement("div");
    bannerScreen.className = "intro-banner-screen";
    applyTransform(bannerScreen, this.config.bannerScreen?.transform);

    const backgroundLayer = document.createElement("div");
    backgroundLayer.className = "intro-banner-background";
    backgroundLayer.id = this.config.bannerScreen?.backgroundLayer?.id || "intro_banner_background_layer";
    applyTransform(backgroundLayer, this.config.bannerScreen?.backgroundLayer?.transform, "absolute");

    const backgroundImagePath = String(this.config.bannerScreen?.backgroundLayer?.imagePath || "").trim();
    if (backgroundImagePath) {
      backgroundLayer.style.backgroundImage = `url("${backgroundImagePath}")`;
      backgroundLayer.style.backgroundSize = "cover";
      backgroundLayer.style.backgroundPosition = "center";
      backgroundLayer.style.backgroundRepeat = "no-repeat";
    }

    const overlayOpacity = Number(this.config.bannerScreen?.backgroundLayer?.overlayOpacity);
    if (Number.isFinite(overlayOpacity) && overlayOpacity > 0) {
      const clamped = Math.min(1, Math.max(0, overlayOpacity));
      backgroundLayer.style.setProperty("--intro-banner-overlay-opacity", String(clamped));
    }

    const bannerImage = document.createElement("img");
    bannerImage.className = "intro-banner-image";
    bannerImage.alt = `${this.config.gameNameText || "Racing Suits"} banner`;

    const bannerImagePath = String(this.config.bannerImagePath || "").trim();
    bannerImage.src = bannerImagePath;

    const fallbackTitle = document.createElement("div");
    fallbackTitle.className = "intro-banner-fallback";
    fallbackTitle.textContent = this.config.gameNameText || "Racing Suits";

    bannerImage.addEventListener("error", () => {
      fallbackTitle.classList.add("is-visible");
      bannerImage.style.visibility = "hidden";
    });

    if (!bannerImagePath) {
      fallbackTitle.classList.add("is-visible");
      bannerImage.style.visibility = "hidden";
    }

    const introVideoShell = document.createElement("div");
    introVideoShell.className = "intro-video-circle-shell";
    introVideoShell.id = this.config.bannerScreen?.videoCircleLayer?.id || "intro_video_circle_layer";
    applyTransform(introVideoShell, this.config.bannerScreen?.videoCircleLayer?.transform, "absolute");

    const introVideoSize = Number(this.config.bannerScreen?.videoCircleLayer?.sizePx);
    const introCircleSizePx = Number.isFinite(introVideoSize) && introVideoSize > 0 ? introVideoSize : 122;
    introVideoShell.style.width = `${introCircleSizePx}px`;
    introVideoShell.style.height = `${introCircleSizePx}px`;

    const introBorderPx = Number(this.config.bannerScreen?.videoCircleLayer?.borderPx);
    const introCircleBorderPx = Number.isFinite(introBorderPx) && introBorderPx >= 0 ? introBorderPx : 2;
    introVideoShell.style.borderWidth = `${introCircleBorderPx}px`;

    const introVideo = document.createElement("video");
    introVideo.className = "intro-video-circle";
    introVideo.playsInline = true;
    introVideo.muted = true;
    introVideo.autoplay = true;
    introVideo.loop = true;
    introVideo.preload = "auto";

    const introVideoPath = String(this.config.bannerScreen?.videoCircleLayer?.videoPath || "").trim();
    if (introVideoPath) {
      introVideo.src = introVideoPath;
    } else {
      introVideoShell.classList.add("is-hidden");
    }

    introVideo.addEventListener("error", () => {
      introVideoShell.classList.add("is-hidden");
    });

    introVideoShell.appendChild(introVideo);
    bannerScreen.append(backgroundLayer, bannerImage, fallbackTitle, introVideoShell);

    const trafficScreen = document.createElement("div");
    trafficScreen.className = "intro-traffic-screen";
    applyTransform(trafficScreen, this.config.trafficLightScreen?.transform);

    const trafficRig = document.createElement("div");
    trafficRig.className = "intro-traffic-rig";

    const { lightStrip, lights } = createTrafficLights(this.config.trafficLightScreen?.lights);
    this.trafficLights = lights;

    trafficRig.append(lightStrip);
    trafficScreen.appendChild(trafficRig);

    overlay.append(bannerScreen, trafficScreen);
    this.container.appendChild(overlay);
    this.overlay = overlay;
  }

  async play() {
    this.mount();
    await nextAnimationFrame();

    const bannerZoomMs = Number.isFinite(this.config.bannerZoomMs) ? this.config.bannerZoomMs : 3000;
    const trafficLightRevealMs = Number.isFinite(this.config.trafficLightRevealMs) ? this.config.trafficLightRevealMs : 500;
    const trafficLightStepMs = Number.isFinite(this.config.trafficLightStepMs) ? this.config.trafficLightStepMs : 750;
    const trafficLightGreenHoldMs = Number.isFinite(this.config.trafficLightGreenHoldMs)
      ? this.config.trafficLightGreenHoldMs
      : 700;
    const sequenceFadeOutMs = Number.isFinite(this.config.sequenceFadeOutMs) ? this.config.sequenceFadeOutMs : 900;

    this.overlay.classList.add("is-visible", "phase-banner");
    await delay(bannerZoomMs);

    this.overlay.classList.remove("phase-banner");
    this.overlay.classList.add("phase-traffic");
    await delay(trafficLightRevealMs);

    const lightCount = this.trafficLights.length;
    const configuredRedStages = Array.isArray(this.config.trafficLightRedStages) ? this.config.trafficLightRedStages : [2, 4];
    const redStages = configuredRedStages
      .map((value) => Number(value))
      .filter((value) => Number.isFinite(value) && value > 0)
      .map((value) => Math.min(lightCount, Math.floor(value)));

    const firstRedStage = redStages[0] || Math.min(2, lightCount);
    const secondRedStage = redStages[1] || Math.min(4, lightCount);

    this.activateTrafficLights(firstRedStage);
    this.playShortBeep();
    await delay(trafficLightStepMs);

    this.activateTrafficLights(secondRedStage);
    this.playShortBeep();
    await delay(trafficLightStepMs);

    this.setGoLights();
    this.playLongBeep();
    await delay(trafficLightGreenHoldMs);

    this.overlay.classList.add("phase-fade-out");
    await delay(sequenceFadeOutMs);

    this.unmount();
  }

  activateTrafficLights(activeCount) {
    this.trafficLights.forEach((light, index) => {
      if (index < activeCount) {
        light.classList.add("is-on");
      } else {
        light.classList.remove("is-on", "is-go");
      }
    });
  }

  setGoLights() {
    this.trafficLights.forEach((light) => {
      light.classList.remove("is-on");
      light.classList.add("is-go");
    });
  }

  playShortBeep() {
    this.startLightBeeps.playShort().catch(() => {
      // Audio may be blocked by browser autoplay policy; sequence should continue.
    });
  }

  playLongBeep() {
    this.startLightBeeps.playLong().catch(() => {
      // Audio may be blocked by browser autoplay policy; sequence should continue.
    });
  }

  unmount() {
    this.container.replaceChildren();
    this.container.classList.remove("is-active");
    this.overlay = null;
  }
}
