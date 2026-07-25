import { StartLightBeeps } from "../audio/start-light-beeps.js";
import { normalizeTransform, toCssTransform } from "../engine/transform-utils.js";

const DEFAULT_LANE_COLORS = ["#b91c1c", "#1d4ed8", "#15803d", "#4b5563"];
const DEFAULT_SUIT_SYMBOLS = {
  hearts: "\u2665",
  clubs: "\u2663",
  diamonds: "\u2666",
  spades: "\u2660",
};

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

function toPositiveInt(value, fallback, min = 1, max = 1000) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return fallback;
  }
  return Math.max(min, Math.min(max, Math.floor(parsed)));
}

function normalizeCurrency(value, fallback) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) {
    return fallback;
  }
  return Math.max(0, Math.floor(parsed));
}

function formatCurrency(value) {
  const numericValue = Number(value);
  if (!Number.isFinite(numericValue)) {
    return "$0";
  }
  return `$${numericValue.toLocaleString("en-US")}`;
}

function inferSuitSymbol(label, fallback = "?") {
  const normalized = String(label || "").toLowerCase();
  if (normalized.includes("heart")) {
    return DEFAULT_SUIT_SYMBOLS.hearts;
  }
  if (normalized.includes("club")) {
    return DEFAULT_SUIT_SYMBOLS.clubs;
  }
  if (normalized.includes("diamond")) {
    return DEFAULT_SUIT_SYMBOLS.diamonds;
  }
  if (normalized.includes("spade")) {
    return DEFAULT_SUIT_SYMBOLS.spades;
  }
  return fallback;
}

function buildRaceRacers({ configRacers, fallbackCards }) {
  const seed = Array.isArray(configRacers) && configRacers.length > 0 ? configRacers : fallbackCards;
  const racers = Array.isArray(seed) ? [...seed] : [];

  while (racers.length < 4) {
    const racerNumber = racers.length + 1;
    racers.push({
      id: `racer_${racerNumber}`,
      label: `Racer ${racerNumber}`,
      imagePath: "",
      laneColor: DEFAULT_LANE_COLORS[racers.length % DEFAULT_LANE_COLORS.length],
      transform: {
        position: { x: 0, y: 0, z: 0 },
        scale: { x: 0, y: 0, z: 0 },
        rotate: { x: 0, y: 0, z: 0 },
      },
      size: { width: 0, height: 0 },
    });
  }

  return racers.slice(0, 4).map((racer, index) => {
    const label = String(racer?.label || `Racer ${index + 1}`);
    return {
      id: String(racer?.id || `racer_${index + 1}`),
      label,
      imagePath: String(racer?.imagePath || ""),
      laneColor: String(racer?.laneColor || DEFAULT_LANE_COLORS[index % DEFAULT_LANE_COLORS.length]),
      suitSymbol: inferSuitSymbol(label, String(label.charAt(0) || "?").toUpperCase()),
      transform: racer?.transform,
      size: racer?.size,
    };
  });
}

function resolveSelectedRacerId({ raceSetup, racers }) {
  const setupRacerId = String(raceSetup?.racerId || "").trim();
  const setupRacerLabel = String(raceSetup?.racerLabel || "").trim().toLowerCase();

  if (setupRacerId && racers.some((racer) => racer.id === setupRacerId)) {
    return setupRacerId;
  }

  if (setupRacerLabel) {
    const byLabel = racers.find((racer) => racer.label.toLowerCase() === setupRacerLabel);
    if (byLabel) {
      return byLabel.id;
    }
  }

  const trailingNumberMatch = setupRacerId.match(/(\d+)$/);
  if (trailingNumberMatch) {
    const index = Number(trailingNumberMatch[1]) - 1;
    if (Number.isInteger(index) && index >= 0 && index < racers.length) {
      return racers[index].id;
    }
  }

  return "";
}

function createFlipCard({
  className,
  backLabel,
  backSubLabel = "",
  backImagePath = "",
  showText = false,
}) {
  const card = document.createElement("div");
  card.className = `${className} flip-card`;

  const inner = document.createElement("div");
  inner.className = "flip-card__inner";

  const back = document.createElement("div");
  back.className = "flip-card__face flip-card__face--back";

  const backImage = document.createElement("img");
  backImage.className = "flip-card__back-image is-hidden";
  backImage.alt = "";
  backImage.decoding = "async";
  backImage.loading = "eager";

  const trimmedBackImagePath = String(backImagePath || "").trim();
  if (trimmedBackImagePath) {
    backImage.src = trimmedBackImagePath;
    backImage.classList.remove("is-hidden");
    backImage.addEventListener("error", () => {
      backImage.classList.add("is-hidden");
    });
  }

  let backTitle = null;
  let backSub = null;
  if (showText) {
    backTitle = document.createElement("span");
    backTitle.className = "flip-card__back-label";
    backTitle.textContent = backLabel || "DOG";

    backSub = document.createElement("span");
    backSub.className = "flip-card__back-sub-label";
    backSub.textContent = backSubLabel;
  }

  back.append(backImage);
  if (backTitle) {
    back.append(backTitle);
  }
  if (backSub) {
    back.append(backSub);
  }

  const front = document.createElement("div");
  front.className = "flip-card__face flip-card__face--front";

  const frontImage = document.createElement("img");
  frontImage.className = "flip-card__front-image";
  frontImage.alt = "";
  frontImage.decoding = "async";
  frontImage.loading = "eager";

  let frontLabel = null;
  if (showText) {
    frontLabel = document.createElement("span");
    frontLabel.className = "flip-card__front-label";
  }

  front.append(frontImage);
  if (frontLabel) {
    front.append(frontLabel);
  }
  inner.append(back, front);
  card.appendChild(inner);

  return {
    element: card,
    frontImage,
    frontLabel,
  };
}

function triggerFlip(cardElement) {
  cardElement.classList.remove("is-flipped");
  // Force reflow so repeated flips with the same class restart animation.
  void cardElement.offsetWidth;
  cardElement.classList.add("is-flipped");
}

function restartCssAnimation(element, className) {
  if (!element) {
    return;
  }
  element.classList.remove(className);
  void element.offsetWidth;
  element.classList.add(className);
}

function updateFlipCardFront({ card, racer }) {
  if (card.frontLabel) {
    card.frontLabel.textContent = racer?.label || "Racer";
  }
  card.frontImage.classList.add("is-hidden");
  card.frontImage.removeAttribute("src");
  card.frontImage.alt = racer?.label ? `${racer.label} card` : "Racer card";

  const imagePath = String(racer?.imagePath || "").trim();
  if (!imagePath) {
    return;
  }

  card.frontImage.src = imagePath;
  card.frontImage.classList.remove("is-hidden");
}

function normalizeBoolean(value, fallback = false) {
  if (typeof value === "boolean") {
    return value;
  }
  return fallback;
}

function createProfilePanel({ raceSetup, config, playerStats }) {
  const chips = normalizeCurrency(raceSetup?.chips, 500);
  const ante = normalizeCurrency(raceSetup?.ante, 0);
  const winStreak = normalizeCurrency(playerStats?.winStreak, 0);
  const totalChipsWon = normalizeCurrency(playerStats?.totalChipsWon, 0);

  const profile = document.createElement("section");
  profile.className = "race-profile";
  profile.id = config?.id || "race_profile";
  applyTransform(profile, config?.transform);

  const avatar = document.createElement("div");
  avatar.className = "race-profile__avatar";
  avatar.textContent = String(config?.avatarText || "P1");

  const info = document.createElement("div");
  info.className = "race-profile__info";

  const playerName = document.createElement("p");
  playerName.className = "race-profile__name";
  playerName.textContent = String(raceSetup?.playerName || config?.name || "Player 1");

  const chipsText = document.createElement("p");
  chipsText.className = "race-profile__chips";
  chipsText.textContent = `${formatCurrency(chips)} chips`;

  const anteText = document.createElement("p");
  anteText.className = "race-profile__ante";
  if (ante > 0) {
    const selectedLabel = String(raceSetup?.racerLabel || "Racer");
    anteText.textContent = `Race queued: ${selectedLabel} with ${formatCurrency(ante)} ante.`;
  } else {
    anteText.textContent = "Flip cards to start the race.";
  }

  const statsText = document.createElement("p");
  statsText.className = "race-profile__stats";
  statsText.textContent = `Win Streak: ${winStreak} | Chips Won: ${formatCurrency(totalChipsWon)}`;

  const menuButton = document.createElement("button");
  menuButton.type = "button";
  menuButton.className = "race-profile__menu";
  menuButton.setAttribute("aria-label", "Open race menu");

  for (let index = 0; index < 3; index += 1) {
    const bar = document.createElement("span");
    bar.className = "race-profile__menu-bar";
    menuButton.appendChild(bar);
  }

  info.append(playerName, chipsText, anteText, statsText);
  profile.append(avatar, info, menuButton);

  return {
    element: profile,
    menuButton,
  };
}

function createLeaderboardPanel({ config, rows, playerName }) {
  const panel = document.createElement("div");
  panel.className = "race-leaderboard-panel";
  panel.id = config?.id || "race_leaderboard_panel";
  applyTransform(panel, config?.transform);

  const title = document.createElement("p");
  title.className = "race-leaderboard-panel__title";
  title.textContent = String(config?.title || "Leaderboard");

  const list = document.createElement("ol");
  list.className = "race-leaderboard-list";

  const safeRows = Array.isArray(rows) ? rows : [];
  if (!safeRows.length) {
    const emptyRow = document.createElement("li");
    emptyRow.className = "race-leaderboard-row is-empty";
    emptyRow.textContent = "No race stats yet.";
    list.appendChild(emptyRow);
  } else {
    safeRows.forEach((row, index) => {
      const item = document.createElement("li");
      item.className = "race-leaderboard-row";

      const rowPlayerName = String(row?.playerName || `Player ${index + 1}`);
      if (rowPlayerName.toLowerCase() === String(playerName || "").toLowerCase()) {
        item.classList.add("is-self");
      }

      const rank = document.createElement("span");
      rank.className = "race-leaderboard-row__rank";
      rank.textContent = `#${index + 1}`;

      const name = document.createElement("span");
      name.className = "race-leaderboard-row__name";
      name.textContent = rowPlayerName;

      const streak = document.createElement("span");
      streak.className = "race-leaderboard-row__streak";
      streak.textContent = `Streak ${normalizeCurrency(row?.winStreak, 0)}`;

      const chips = document.createElement("span");
      chips.className = "race-leaderboard-row__chips";
      chips.textContent = `${formatCurrency(normalizeCurrency(row?.totalChipsWon, 0))} won`;

      item.append(rank, name, streak, chips);
      list.appendChild(item);
    });
  }

  panel.append(title, list);
  return panel;
}

function createProfileMenu({
  config,
  settings,
  onSettingChange,
  onTutorialStart,
  canInteract,
}) {
  const overlay = document.createElement("section");
  overlay.className = "race-profile-menu";
  overlay.id = config?.id || "race_profile_menu";
  applyTransform(overlay, config?.transform, "absolute");
  overlay.setAttribute("aria-label", "Race menu");
  overlay.setAttribute("aria-hidden", "true");

  const backdrop = document.createElement("button");
  backdrop.type = "button";
  backdrop.className = "race-profile-menu__backdrop";
  backdrop.setAttribute("aria-label", "Close race menu");

  const panel = document.createElement("div");
  panel.className = "race-profile-menu__panel";

  const header = document.createElement("div");
  header.className = "race-profile-menu__header";

  const title = document.createElement("h2");
  title.className = "race-profile-menu__title";
  title.textContent = String(config?.title || "Menu");

  const closeIconButton = document.createElement("button");
  closeIconButton.type = "button";
  closeIconButton.className = "race-profile-menu__icon-close";
  closeIconButton.setAttribute("aria-label", "Close menu");
  closeIconButton.textContent = "X";

  header.append(title, closeIconButton);

  const mainView = document.createElement("div");
  mainView.className = "race-profile-menu__view is-main";

  const tutorialButton = document.createElement("button");
  tutorialButton.type = "button";
  tutorialButton.className = "race-profile-menu__action";
  tutorialButton.textContent = String(config?.tutorialLabel || "Tutorial");

  const settingsButton = document.createElement("button");
  settingsButton.type = "button";
  settingsButton.className = "race-profile-menu__action";
  settingsButton.textContent = String(config?.settingsLabel || "Settings");

  const resumeButton = document.createElement("button");
  resumeButton.type = "button";
  resumeButton.className = "race-profile-menu__action";
  resumeButton.textContent = String(config?.resumeLabel || "Resume");

  mainView.append(tutorialButton, settingsButton, resumeButton);

  const settingsView = document.createElement("div");
  settingsView.className = "race-profile-menu__view is-settings is-hidden";

  const settingsTitle = document.createElement("p");
  settingsTitle.className = "race-profile-menu__section-title";
  settingsTitle.textContent = String(config?.settings?.title || "Settings");

  const toggles = document.createElement("div");
  toggles.className = "race-profile-menu__toggles";

  const inputsByKey = new Map();

  function createToggle({ key, label, checked }) {
    const row = document.createElement("label");
    row.className = "race-profile-menu__toggle";

    const text = document.createElement("span");
    text.className = "race-profile-menu__toggle-label";
    text.textContent = label;

    const input = document.createElement("input");
    input.type = "checkbox";
    input.checked = Boolean(checked);
    input.className = "race-profile-menu__toggle-input";
    input.addEventListener("change", () => {
      if (typeof canInteract === "function" && !canInteract(input)) {
        input.checked = !input.checked;
        return;
      }
      if (typeof onSettingChange === "function") {
        onSettingChange(key, input.checked);
      }
    });

    row.append(text, input);
    toggles.appendChild(row);
    inputsByKey.set(key, input);
  }

  createToggle({
    key: "animationsEnabled",
    label: String(config?.settings?.animationLabel || "Dog Animations"),
    checked: settings?.animationsEnabled,
  });
  createToggle({
    key: "soundEnabled",
    label: String(config?.settings?.soundLabel || "Sound"),
    checked: settings?.soundEnabled,
  });
  createToggle({
    key: "instantWinEnabled",
    label: String(config?.settings?.instantWinLabel || "Instant Win"),
    checked: settings?.instantWinEnabled,
  });

  const settingsBackButton = document.createElement("button");
  settingsBackButton.type = "button";
  settingsBackButton.className = "race-profile-menu__close";
  settingsBackButton.textContent = String(config?.settingsBackLabel || "Back");

  settingsView.append(settingsTitle, toggles, settingsBackButton);

  const closeButton = document.createElement("button");
  closeButton.type = "button";
  closeButton.className = "race-profile-menu__close";
  closeButton.textContent = String(config?.closeLabel || "Close");

  const footer = document.createElement("div");
  footer.className = "race-profile-menu__footer";
  footer.appendChild(closeButton);

  function setView(viewName) {
    const showMain = viewName !== "settings";
    mainView.classList.toggle("is-hidden", !showMain);
    settingsView.classList.toggle("is-hidden", showMain);
  }

  function open() {
    overlay.classList.add("is-open");
    overlay.setAttribute("aria-hidden", "false");
    setView("main");
  }

  function close() {
    overlay.classList.remove("is-open");
    overlay.setAttribute("aria-hidden", "true");
    setView("main");
  }

  function showSettings() {
    setView("settings");
  }

  function showMain() {
    setView("main");
  }

  function sync(nextSettings) {
    inputsByKey.forEach((input, key) => {
      if (Object.prototype.hasOwnProperty.call(nextSettings, key)) {
        input.checked = Boolean(nextSettings[key]);
      }
    });
  }

  function allowInteractionFor(element) {
    if (typeof canInteract !== "function") {
      return true;
    }
    return canInteract(element);
  }

  tutorialButton.addEventListener("click", () => {
    if (!allowInteractionFor(tutorialButton)) {
      return;
    }
    close();
    if (typeof onTutorialStart === "function") {
      onTutorialStart();
    }
  });

  settingsButton.addEventListener("click", () => {
    if (!allowInteractionFor(settingsButton)) {
      return;
    }
    showSettings();
  });

  settingsBackButton.addEventListener("click", () => {
    if (!allowInteractionFor(settingsBackButton)) {
      return;
    }
    showMain();
  });

  resumeButton.addEventListener("click", () => {
    if (!allowInteractionFor(resumeButton)) {
      return;
    }
    close();
  });

  closeButton.addEventListener("click", () => {
    if (!allowInteractionFor(closeButton)) {
      return;
    }
    close();
  });

  closeIconButton.addEventListener("click", () => {
    if (!allowInteractionFor(closeIconButton)) {
      return;
    }
    close();
  });

  backdrop.addEventListener("click", () => {
    if (!allowInteractionFor(backdrop)) {
      return;
    }
    close();
  });

  panel.append(header, mainView, settingsView, footer);
  overlay.append(backdrop, panel);

  return {
    element: overlay,
    open,
    close,
    showMain,
    showSettings,
    sync,
    refs: {
      tutorialButton,
      settingsButton,
      resumeButton,
      closeButton,
      closeIconButton,
      settingsBackButton,
      backdrop,
      toggleInputs: inputsByKey,
    },
  };
}

function createRaceStartOverlay({ lightCount = 5 } = {}) {
  const overlay = document.createElement("section");
  overlay.className = "race-start-overlay";
  overlay.setAttribute("aria-hidden", "true");

  const rig = document.createElement("div");
  rig.className = "race-start-overlay__rig";

  const lightStrip = document.createElement("div");
  lightStrip.className = "race-start-overlay__lights";

  const lights = [];
  for (let index = 0; index < lightCount; index += 1) {
    const light = document.createElement("span");
    light.className = "race-start-overlay__light";
    lightStrip.appendChild(light);
    lights.push(light);
  }

  rig.appendChild(lightStrip);
  overlay.appendChild(rig);

  return {
    element: overlay,
    lights,
  };
}

function createGuidedTutorialOverlay({ config, screen }) {
  const overlay = document.createElement("section");
  overlay.className = "race-guided-tutorial";
  overlay.setAttribute("aria-hidden", "true");

  const shade = document.createElement("div");
  shade.className = "race-guided-tutorial__shade";

  const ring = document.createElement("div");
  ring.className = "race-guided-tutorial__ring";

  const card = document.createElement("div");
  card.className = "race-guided-tutorial__card";

  const title = document.createElement("h3");
  title.className = "race-guided-tutorial__title";
  title.textContent = String(config?.title || "Tutorial");

  const progress = document.createElement("p");
  progress.className = "race-guided-tutorial__progress";

  const text = document.createElement("p");
  text.className = "race-guided-tutorial__text";

  const controls = document.createElement("div");
  controls.className = "race-guided-tutorial__controls";

  const skipButton = document.createElement("button");
  skipButton.type = "button";
  skipButton.className = "race-guided-tutorial__skip";
  skipButton.textContent = String(config?.skipLabel || "Skip");

  const nextButton = document.createElement("button");
  nextButton.type = "button";
  nextButton.className = "race-guided-tutorial__next is-hidden";
  nextButton.textContent = String(config?.nextLabel || "Next");

  controls.append(skipButton, nextButton);
  card.append(title, progress, text, controls);
  overlay.append(shade, ring, card);

  let isActive = false;
  let steps = [];
  let index = 0;
  let onComplete = null;
  let onSkip = null;
  let currentTarget = null;
  let targetEvent = "click";
  let cleanupStepListener = () => {};
  let expectedTarget = null;

  function clearStepListener() {
    cleanupStepListener();
    cleanupStepListener = () => {};
  }

  function clearTargetHighlight() {
    if (currentTarget) {
      currentTarget.classList.remove("is-tutorial-target");
      currentTarget = null;
    }
    expectedTarget = null;
    ring.classList.remove("is-visible");
  }

  function placeRingAroundTarget() {
    if (!currentTarget) {
      ring.classList.remove("is-visible");
      return;
    }

    const screenRect = screen.getBoundingClientRect();
    const targetRect = currentTarget.getBoundingClientRect();
    const padding = 8;
    const width = targetRect.width + padding * 2;
    const height = targetRect.height + padding * 2;
    const left = targetRect.left - screenRect.left - padding;
    const top = targetRect.top - screenRect.top - padding;

    ring.style.width = `${Math.max(24, width)}px`;
    ring.style.height = `${Math.max(24, height)}px`;
    ring.style.left = `${left}px`;
    ring.style.top = `${top}px`;
    ring.classList.add("is-visible");
  }

  function bindTarget(target) {
    clearTargetHighlight();
    if (!target) {
      return;
    }

    currentTarget = target;
    expectedTarget = target;
    currentTarget.classList.add("is-tutorial-target");
    placeRingAroundTarget();
  }

  function updateProgress() {
    const total = steps.length;
    progress.textContent = total > 0 ? `Step ${Math.min(index + 1, total)} / ${total}` : "";
  }

  function finish(reason) {
    clearStepListener();
    clearTargetHighlight();
    isActive = false;
    overlay.classList.remove("is-active");
    overlay.setAttribute("aria-hidden", "true");
    window.removeEventListener("resize", placeRingAroundTarget);
    screen.removeEventListener("scroll", placeRingAroundTarget, true);

    if (reason === "complete" && typeof onComplete === "function") {
      onComplete();
      return;
    }
    if (reason === "skip" && typeof onSkip === "function") {
      onSkip();
    }
  }

  function advance() {
    if (!isActive) {
      return;
    }

    clearStepListener();
    clearTargetHighlight();

    if (index >= steps.length) {
      finish("complete");
      return;
    }

    const step = steps[index];
    updateProgress();
    text.textContent = String(step?.text || "");

    if (typeof step?.beforeEnter === "function") {
      step.beforeEnter();
    }

    const target = typeof step?.target === "function" ? step.target() : step?.target;
    const manualAdvance = step?.manual === true || !target;
    targetEvent = String(step?.event || "click");

    bindTarget(target);

    if (manualAdvance) {
      nextButton.classList.remove("is-hidden");
      return;
    }

    nextButton.classList.add("is-hidden");
    const listener = () => {
      index += 1;
      window.setTimeout(advance, 20);
    };
    target.addEventListener(targetEvent, listener, { once: true });
    cleanupStepListener = () => {
      target.removeEventListener(targetEvent, listener);
    };
  }

  skipButton.addEventListener("click", () => {
    finish("skip");
  });

  nextButton.addEventListener("click", () => {
    if (!isActive) {
      return;
    }
    index += 1;
    advance();
  });

  function start({ steps: nextSteps, onComplete: nextComplete, onSkip: nextSkip }) {
    steps = Array.isArray(nextSteps) ? nextSteps.filter(Boolean) : [];
    onComplete = nextComplete;
    onSkip = nextSkip;
    index = 0;
    isActive = true;
    overlay.classList.add("is-active");
    overlay.setAttribute("aria-hidden", "false");
    nextButton.classList.add("is-hidden");
    window.addEventListener("resize", placeRingAroundTarget);
    screen.addEventListener("scroll", placeRingAroundTarget, true);
    advance();
  }

  return {
    element: overlay,
    start,
    isActive() {
      return isActive;
    },
    isExpectedTarget(element) {
      if (!isActive || !expectedTarget || !element) {
        return false;
      }
      return expectedTarget === element || expectedTarget.contains(element);
    },
    refreshTargetRing: placeRingAroundTarget,
    stop(reason = "skip") {
      if (!isActive) {
        return;
      }
      finish(reason);
    },
  };
}

export function showRaceTrackScreen({
  container,
  config,
  raceSetup,
  fallbackCards = [],
  settings = {},
  leaderboardRows = [],
  playerStats = null,
  audioConfig = null,
  onSettingsChange,
  onRaceComplete,
}) {
  if (!container) {
    throw new Error("Missing race screen container.");
  }

  container.replaceChildren();
  container.classList.add("is-active");

  const racers = buildRaceRacers({
    configRacers: config?.racers,
    fallbackCards,
  });
  const selectedRacerId = resolveSelectedRacerId({ raceSetup, racers });

  const trackLength = toPositiveInt(config?.trackLength, 12, 4, 24);
  const checkpointCardCountRaw = Number(config?.checkpointCardCount);
  const checkpointCardCount =
    Number.isFinite(checkpointCardCountRaw) && checkpointCardCountRaw > 0
      ? toPositiveInt(checkpointCardCountRaw, trackLength - 1, 1, trackLength - 1)
      : trackLength - 1;
  const checkpointLengths = Array.from({ length: checkpointCardCount }, (_, index) => index + 1);

  const flipButtonLabel = String(config?.flipButtonLabel || "RACE");
  const resetButtonLabel = String(config?.resetButtonLabel || "RESET RACE");
  const finishButtonLabel = String(config?.finishButtonLabel || "FINISHED");
  const winnerTransitionMs = toPositiveInt(config?.winnerTransitionMs, 1200, 300, 5000);
  const startSequenceEnabled = config?.startSequence?.enabled !== false;
  const autoFlipEnabled = config?.startSequence?.autoFlip !== false;
  const autoFlipIntervalMs = toPositiveInt(config?.startSequence?.autoFlipIntervalMs, 700, 120, 5000);
  const trafficLightRevealMs = toPositiveInt(config?.startSequence?.trafficLightRevealMs, 500, 0, 5000);
  const trafficLightStepMs = toPositiveInt(config?.startSequence?.trafficLightStepMs, 750, 120, 5000);
  const trafficLightGreenHoldMs = toPositiveInt(config?.startSequence?.trafficLightGreenHoldMs, 650, 120, 5000);
  const lightCount = 5;
  const configuredRedStages = Array.isArray(config?.startSequence?.trafficLightRedStages)
    ? config.startSequence.trafficLightRedStages
    : [2, 4];
  const redStages = configuredRedStages
    .map((value) => Number(value))
    .filter((value) => Number.isFinite(value) && value > 0)
    .map((value) => Math.min(lightCount, Math.floor(value)));
  const firstRedStage = redStages[0] || 2;
  const secondRedStage = redStages[1] || 4;

  const effectsEnabled = config?.effects?.enabled !== false;
  const segmentIgnitionMs = toPositiveInt(config?.effects?.segmentIgnitionMs, 520, 120, 3000);
  const laserMs = toPositiveInt(config?.effects?.laserMs, 420, 120, 3000);
  const impactMs = toPositiveInt(config?.effects?.impactMs, 620, 160, 4000);
  const setbackShakeMs = toPositiveInt(config?.effects?.setbackShakeMs, 560, 180, 4000);

  const state = {
    positionsByRacerId: Object.fromEntries(racers.map((racer) => [racer.id, 0])),
    lastRenderedPositionsByRacerId: Object.fromEntries(racers.map((racer) => [racer.id, 0])),
    resolvedCheckpointLengths: new Set(),
    checkpointSuitByLength: new Map(),
    winnerRacerId: "",
    turnCount: 0,
    hasRaceStarted: false,
    isRacing: false,
    isTutorialActive: false,
    settings: {
      animationsEnabled: normalizeBoolean(settings?.animationsEnabled, true),
      soundEnabled: normalizeBoolean(settings?.soundEnabled, true),
      instantWinEnabled: normalizeBoolean(settings?.instantWinEnabled, false),
    },
  };

  let autoRaceTimerId = 0;
  let isDisposed = false;

  const screen = document.createElement("section");
  screen.className = "race-track-screen";
  screen.id = config?.id || "screen_race_track";
  screen.setAttribute("aria-label", "Race track screen");
  applyTransform(screen, config?.transform);
  screen.style.setProperty("--segment-ignite-ms", `${segmentIgnitionMs}ms`);
  screen.style.setProperty("--laser-ms", `${laserMs}ms`);
  screen.style.setProperty("--impact-ms", `${impactMs}ms`);
  screen.style.setProperty("--setback-ms", `${setbackShakeMs}ms`);

  const fxLayer = document.createElement("div");
  fxLayer.className = "race-track-fx-layer";

  const startLightBeeps = new StartLightBeeps({
    ...(audioConfig || {}),
    enabled: audioConfig?.enabled !== false,
  });

  const profile = createProfilePanel({
    raceSetup,
    config: config?.profile,
    playerStats,
  });

  const title = document.createElement("h1");
  title.className = "race-track-title";
  title.textContent = config?.title || "Race Track";

  const board = document.createElement("section");
  board.className = "race-track-board";

  const laneViews = new Map();
  racers.forEach((racer) => {
    const laneRow = document.createElement("div");
    laneRow.className = "race-lane";
    laneRow.dataset.racerId = racer.id;
    laneRow.style.setProperty("--lane-color", racer.laneColor);
    if (selectedRacerId && selectedRacerId === racer.id) {
      laneRow.classList.add("is-picked");
    }
    applyTransform(laneRow, racer.transform);
    laneRow.addEventListener("animationend", (event) => {
      if (event.animationName === "raceLaneSetbackShake") {
        laneRow.classList.remove("is-setback");
      }
      if (event.animationName === "raceLaneTargetPulse") {
        laneRow.classList.remove("is-targeted");
      }
    });

    if (racer?.size?.width > 0) {
      laneRow.style.width = `${racer.size.width}px`;
    }
    if (racer?.size?.height > 0) {
      laneRow.style.height = `${racer.size.height}px`;
    }

    const racerCard = document.createElement("div");
    racerCard.className = "race-lane__racer-card";

    const racerAvatar = document.createElement("img");
    racerAvatar.className = "race-lane__avatar";
    racerAvatar.alt = `${racer.label} racer`;
    const racerImagePath = String(racer.imagePath || "").trim();
    if (racerImagePath) {
      racerAvatar.src = racerImagePath;
    } else {
      racerAvatar.classList.add("is-hidden");
    }

    const avatarFallback = document.createElement("span");
    avatarFallback.className = "race-lane__avatar-fallback";
    avatarFallback.textContent = racer.suitSymbol;
    if (!racerImagePath) {
      avatarFallback.classList.add("is-visible");
    }

    racerAvatar.addEventListener("error", () => {
      racerAvatar.classList.add("is-hidden");
      avatarFallback.classList.add("is-visible");
    });

    racerCard.append(racerAvatar, avatarFallback);

    const segmentTrack = document.createElement("div");
    segmentTrack.className = "race-lane__segments";
    segmentTrack.style.gridTemplateColumns = `repeat(${trackLength}, minmax(0, 1fr))`;

    const segments = [];
    for (let lengthIndex = 1; lengthIndex <= trackLength; lengthIndex += 1) {
      const segment = document.createElement("div");
      segment.className = "race-segment";
      segment.dataset.length = String(lengthIndex);
      segment.addEventListener("animationend", (event) => {
        if (event.animationName === "raceSegmentIgnite") {
          segment.classList.remove("is-ignite");
        }
        if (event.animationName === "raceSegmentSetbackImpact") {
          segment.classList.remove("is-setback-impact");
        }
      });
      segmentTrack.appendChild(segment);
      segments.push(segment);
    }

    const finishLine = document.createElement("div");
    finishLine.className = "race-finish-line";
    finishLine.setAttribute("aria-hidden", "true");

    laneRow.append(racerCard, segmentTrack, finishLine);
    board.appendChild(laneRow);

    laneViews.set(racer.id, {
      row: laneRow,
      racerCard,
      segments,
      racer,
    });
  });

  const checkpointRow = document.createElement("section");
  checkpointRow.className = "race-checkpoint-row";

  const checkpointCards = document.createElement("div");
  checkpointCards.className = "race-checkpoint-cards";
  checkpointCards.style.gridTemplateColumns = `repeat(${checkpointLengths.length}, minmax(0, 1fr))`;
  applyTransform(checkpointCards, config?.lengthCards?.transform);

  const checkpointCardViews = new Map();
  checkpointLengths.forEach((lengthValue) => {
    const checkpointCard = createFlipCard({
      className: "race-checkpoint-card",
      backLabel: config?.lengthCards?.backLabel || "DOG",
      backSubLabel: `L${lengthValue}`,
      backImagePath: config?.lengthCards?.backImagePath,
      showText: Boolean(config?.lengthCards?.showText),
    });
    checkpointCard.element.dataset.length = String(lengthValue);
    checkpointCard.element.setAttribute("aria-label", `Length card ${lengthValue}`);
    checkpointCards.appendChild(checkpointCard.element);
    checkpointCardViews.set(lengthValue, checkpointCard);
  });
  checkpointRow.appendChild(checkpointCards);

  const drawZone = document.createElement("section");
  drawZone.className = "race-draw-zone";

  const leaderboardPanel = createLeaderboardPanel({
    config: config?.leaderboard,
    rows: leaderboardRows,
    playerName: raceSetup?.playerName,
  });

  const mainCard = createFlipCard({
    className: "race-main-card",
    backLabel: config?.drawCard?.backLabel || "DOG",
    backSubLabel: "Draw",
    backImagePath: config?.drawCard?.backImagePath,
    showText: Boolean(config?.drawCard?.showText),
  });
  mainCard.element.id = config?.drawCard?.id || "race_main_draw_card";
  applyTransform(mainCard.element, config?.drawCard?.transform);

  const mainCardSizePx = toPositiveInt(config?.drawCard?.sizePx, 184, 120, 320);
  mainCard.element.style.width = `${mainCardSizePx}px`;
  mainCard.element.style.height = `${mainCardSizePx}px`;

  drawZone.append(leaderboardPanel, mainCard.element);

  const controls = document.createElement("section");
  controls.className = "race-control-panel";
  controls.id = config?.statusPanel?.id || "race_control_panel";
  applyTransform(controls, config?.statusPanel?.transform);

  const statusText = document.createElement("p");
  statusText.className = "race-control-panel__status";

  const actionButton = document.createElement("button");
  actionButton.type = "button";
  actionButton.className = "race-control-panel__button";
  actionButton.textContent = flipButtonLabel;
  actionButton.setAttribute("aria-label", "Flip race card");

  controls.append(statusText, actionButton);

  const startOverlay = createRaceStartOverlay({
    lightCount,
  });

  const tutorialOverlay = createGuidedTutorialOverlay({
    config: config?.guidedTutorial,
    screen,
  });
  let tutorialController = tutorialOverlay;

  function markTutorialCompleted() {
    if (typeof onSettingsChange === "function") {
      onSettingsChange({
        tutorialCompleted: true,
      });
    }
  }

  function canAnimate() {
    return state.settings.animationsEnabled;
  }

  function canPlaySound() {
    return state.settings.soundEnabled && audioConfig?.enabled !== false;
  }

  function canRunEffects() {
    return effectsEnabled && canAnimate();
  }

  function canInteractForTutorial(element) {
    if (!state.isTutorialActive) {
      return true;
    }
    return tutorialController && tutorialController.isExpectedTarget(element);
  }

  function applyRuntimeSettings() {
    screen.classList.toggle("is-dog-animations-off", !canAnimate());
  }

  function clearAutoRaceTimer() {
    if (autoRaceTimerId) {
      window.clearTimeout(autoRaceTimerId);
      autoRaceTimerId = 0;
    }
  }

  function playShortBeep() {
    if (!canPlaySound()) {
      return;
    }
    startLightBeeps.playShort().catch(() => {
      // Autoplay policy may block sound; sequence should continue.
    });
  }

  function playLongBeep() {
    if (!canPlaySound()) {
      return;
    }
    startLightBeeps.playLong().catch(() => {
      // Autoplay policy may block sound; sequence should continue.
    });
  }

  function showStartOverlay() {
    startOverlay.element.classList.add("is-visible");
    startOverlay.element.setAttribute("aria-hidden", "false");
  }

  function hideStartOverlay() {
    startOverlay.element.classList.remove("is-visible");
    startOverlay.element.setAttribute("aria-hidden", "true");
  }

  function resetStartLights() {
    startOverlay.lights.forEach((light) => {
      light.classList.remove("is-red", "is-green");
    });
  }

  function setStartLightsRed(activeCount) {
    startOverlay.lights.forEach((light, index) => {
      light.classList.remove("is-green");
      light.classList.toggle("is-red", index < activeCount);
    });
  }

  function setStartLightsGreen() {
    startOverlay.lights.forEach((light) => {
      light.classList.remove("is-red");
      light.classList.add("is-green");
    });
  }

  function isActiveScreen() {
    return !isDisposed && screen.isConnected;
  }

  function delay(ms) {
    return new Promise((resolve) => {
      window.setTimeout(resolve, ms);
    });
  }

  async function waitIfActive(ms) {
    if (ms <= 0) {
      return isActiveScreen();
    }
    await delay(ms);
    return isActiveScreen();
  }

  async function runStartLightsSequence() {
    if (!startSequenceEnabled) {
      return true;
    }

    showStartOverlay();
    resetStartLights();

    if (!(await waitIfActive(trafficLightRevealMs))) {
      return false;
    }

    setStartLightsRed(firstRedStage);
    playShortBeep();
    if (!(await waitIfActive(trafficLightStepMs))) {
      return false;
    }

    setStartLightsRed(secondRedStage);
    playShortBeep();
    if (!(await waitIfActive(trafficLightStepMs))) {
      return false;
    }

    setStartLightsGreen();
    playLongBeep();
    if (!(await waitIfActive(trafficLightGreenHoldMs))) {
      return false;
    }

    hideStartOverlay();
    return true;
  }

  function pickRandomRacer() {
    const randomIndex = Math.floor(Math.random() * racers.length);
    return racers[randomIndex];
  }

  function updateStatus(message) {
    statusText.textContent = message;
  }

  function toScreenRelativeCenter(element) {
    if (!element) {
      return null;
    }

    const screenRect = screen.getBoundingClientRect();
    const rect = element.getBoundingClientRect();
    return {
      x: rect.left - screenRect.left + rect.width / 2,
      y: rect.top - screenRect.top + rect.height / 2,
    };
  }

  function spawnLaserBeam({ fromElement, toElement, color }) {
    if (!canRunEffects() || !fromElement || !toElement) {
      return;
    }

    const start = toScreenRelativeCenter(fromElement);
    const end = toScreenRelativeCenter(toElement);
    if (!start || !end) {
      return;
    }

    const deltaX = end.x - start.x;
    const deltaY = end.y - start.y;
    const distance = Math.hypot(deltaX, deltaY);
    if (distance < 6) {
      return;
    }

    const angle = (Math.atan2(deltaY, deltaX) * 180) / Math.PI;
    const beam = document.createElement("div");
    beam.className = "race-laser-beam";
    beam.style.left = `${start.x}px`;
    beam.style.top = `${start.y}px`;
    beam.style.width = `${distance}px`;
    beam.style.transform = `translateY(-50%) rotate(${angle}deg)`;
    beam.style.setProperty("--laser-color", String(color || "#38bdf8"));
    fxLayer.appendChild(beam);

    window.setTimeout(() => {
      beam.remove();
    }, laserMs + 140);
  }

  function spawnImpactFlash({ targetElement, color, strong = false }) {
    if (!canRunEffects() || !targetElement) {
      return;
    }

    const center = toScreenRelativeCenter(targetElement);
    if (!center) {
      return;
    }

    const impact = document.createElement("div");
    impact.className = strong ? "race-impact-flash is-strong" : "race-impact-flash";
    impact.style.left = `${center.x}px`;
    impact.style.top = `${center.y}px`;
    impact.style.setProperty("--impact-color", String(color || "#fb7185"));
    fxLayer.appendChild(impact);

    window.setTimeout(() => {
      impact.remove();
    }, impactMs + 120);
  }

  function triggerCheckpointStrikeEffects({ lengthValue, targetRacerId, didSetback }) {
    if (!canRunEffects()) {
      return;
    }

    const checkpointCard = checkpointCardViews.get(lengthValue);
    const laneView = laneViews.get(targetRacerId);
    if (!checkpointCard || !laneView) {
      return;
    }

    const laneColor = laneView.racer?.laneColor || "#38bdf8";
    const targetSegmentIndex = Math.max(0, Math.min(laneView.segments.length - 1, lengthValue - 1));
    const targetSegment = laneView.segments[targetSegmentIndex];

    spawnLaserBeam({
      fromElement: checkpointCard.element,
      toElement: laneView.racerCard || laneView.row,
      color: laneColor,
    });
    spawnImpactFlash({
      targetElement: laneView.racerCard || laneView.row,
      color: laneColor,
      strong: didSetback,
      });

      if (didSetback) {
      restartCssAnimation(laneView.row, "is-setback");
      if (targetSegment) {
        restartCssAnimation(targetSegment, "is-setback-impact");
        spawnImpactFlash({
          targetElement: targetSegment,
          color: laneColor,
          strong: true,
        });
      }
      return;
    }

    restartCssAnimation(laneView.row, "is-targeted");
  }

  function resetCheckpointCards() {
    checkpointCardViews.forEach((cardView) => {
      cardView.element.classList.remove("is-flipped");
      if (cardView.frontLabel) {
        cardView.frontLabel.textContent = "";
      }
      cardView.frontImage.classList.add("is-hidden");
      cardView.frontImage.removeAttribute("src");
    });
  }

  function renderLanes() {
    racers.forEach((racer) => {
      const laneView = laneViews.get(racer.id);
      if (!laneView) {
        return;
      }
      const racerPosition = state.positionsByRacerId[racer.id];
      const lastRenderedPosition = state.lastRenderedPositionsByRacerId[racer.id] || 0;
      laneView.segments.forEach((segment, index) => {
        const lengthValue = index + 1;
        const checkpointOwnerRacerId = state.checkpointSuitByLength.get(lengthValue);

        segment.classList.toggle("is-lit", lengthValue <= racerPosition);
        segment.classList.toggle("is-head", racerPosition > 0 && lengthValue === racerPosition);
        segment.classList.toggle("is-cleared", state.resolvedCheckpointLengths.has(lengthValue));
        segment.classList.toggle("is-checkpoint-hit", checkpointOwnerRacerId === racer.id);
        segment.textContent = checkpointOwnerRacerId === racer.id ? racer.suitSymbol : "";

        if (canRunEffects() && lengthValue <= racerPosition && lengthValue > lastRenderedPosition) {
          restartCssAnimation(segment, "is-ignite");
        }
      });
      state.lastRenderedPositionsByRacerId[racer.id] = racerPosition;
    });
  }

  function setActionButton({ label, disabled }) {
    actionButton.textContent = label;
    actionButton.disabled = Boolean(disabled);
  }

  function resetRace({ autoStart = false } = {}) {
    clearAutoRaceTimer();
    state.turnCount = 0;
    state.winnerRacerId = "";
    state.hasRaceStarted = false;
    state.isRacing = false;
    state.resolvedCheckpointLengths.clear();
    state.checkpointSuitByLength.clear();
    racers.forEach((racer) => {
      state.positionsByRacerId[racer.id] = 0;
      state.lastRenderedPositionsByRacerId[racer.id] = 0;
    });
    mainCard.element.classList.remove("is-flipped");
    if (mainCard.frontLabel) {
      mainCard.frontLabel.textContent = "";
    }
    mainCard.frontImage.classList.add("is-hidden");
    mainCard.frontImage.removeAttribute("src");
    resetCheckpointCards();
    renderLanes();
    hideStartOverlay();
    setActionButton({
      label: flipButtonLabel,
      disabled: false,
    });
    updateStatus("Race ready.");
    if (autoStart) {
      startRaceFlow();
    }
  }

  function triggerFlipCard(cardElement) {
    if (!cardElement) {
      return;
    }
    if (!canAnimate()) {
      cardElement.classList.add("is-flipped");
      return;
    }
    triggerFlip(cardElement);
  }

  function resolveCheckpointFlips(eventLines) {
    checkpointLengths.forEach((lengthValue) => {
      if (state.resolvedCheckpointLengths.has(lengthValue)) {
        return;
      }

      const allCleared = racers.every((racer) => state.positionsByRacerId[racer.id] > lengthValue);
      if (!allCleared) {
        return;
      }

      state.resolvedCheckpointLengths.add(lengthValue);
      const checkpointRacer = pickRandomRacer();
      state.checkpointSuitByLength.set(lengthValue, checkpointRacer.id);

      const checkpointCard = checkpointCardViews.get(lengthValue);
      if (checkpointCard) {
        updateFlipCardFront({ card: checkpointCard, racer: checkpointRacer });
        triggerFlipCard(checkpointCard.element);
      }

      const didSetback = state.positionsByRacerId[checkpointRacer.id] > lengthValue;
      if (didSetback) {
        state.positionsByRacerId[checkpointRacer.id] = lengthValue;
        eventLines.push(
          `Length ${lengthValue} flipped ${checkpointRacer.label}. ${checkpointRacer.label} goes back to length ${lengthValue}.`,
        );
      } else {
        eventLines.push(
          `Length ${lengthValue} flipped ${checkpointRacer.label}. Suit marker set on length ${lengthValue}.`,
        );
      }

      triggerCheckpointStrikeEffects({
        lengthValue,
        targetRacerId: checkpointRacer.id,
        didSetback,
      });
    });
  }

  function findWinner() {
    const maxDistance = Math.max(
      ...racers.map((racer) => state.positionsByRacerId[racer.id]),
    );
    if (maxDistance < trackLength) {
      return null;
    }

    const leaders = racers.filter((racer) => state.positionsByRacerId[racer.id] === maxDistance);
    if (!leaders.length) {
      return null;
    }

    const randomLeader = leaders[Math.floor(Math.random() * leaders.length)];
    return randomLeader;
  }

  function completeRaceWithWinner(winner, eventLines) {
    state.winnerRacerId = winner.id;
    state.isRacing = false;
    clearAutoRaceTimer();

    const winnerLine = `${winner.label} wins the race.`;
    eventLines.push(winnerLine);
    updateStatus(winnerLine);

    const hasResultCallback = typeof onRaceComplete === "function";
    if (hasResultCallback) {
      setActionButton({
        label: finishButtonLabel,
        disabled: true,
      });

      const winnerRacer = racers.find((racer) => racer.id === winner.id) || null;
      const selectedRacer = racers.find((racer) => racer.id === selectedRacerId) || null;
      window.setTimeout(() => {
        if (!isActiveScreen()) {
          return;
        }
        onRaceComplete({
          winnerId: winner.id,
          winnerLabel: winner.label,
          winnerImagePath: winnerRacer?.imagePath || "",
          selectedRacerId,
          selectedRacerLabel: selectedRacer?.label || "",
          selectedRacerImagePath: selectedRacer?.imagePath || "",
          playerWon: Boolean(selectedRacerId) && selectedRacerId === winner.id,
          turnCount: state.turnCount,
          raceSetup,
        });
      }, winnerTransitionMs);
      return;
    }

    setActionButton({
      label: resetButtonLabel,
      disabled: false,
    });
  }

  function runRaceTurn() {
    if (state.isTutorialActive || state.winnerRacerId || !state.hasRaceStarted) {
      return;
    }

    state.turnCount += 1;
    const drawnRacer = pickRandomRacer();
    updateFlipCardFront({ card: mainCard, racer: drawnRacer });
    triggerFlipCard(mainCard.element);

    state.positionsByRacerId[drawnRacer.id] = Math.min(
      trackLength,
      state.positionsByRacerId[drawnRacer.id] + 1,
    );

    const eventLines = [
      `Turn ${state.turnCount}: ${drawnRacer.label} advances to ${state.positionsByRacerId[drawnRacer.id]}/${trackLength}.`,
    ];

    resolveCheckpointFlips(eventLines);
    renderLanes();

    const winner = findWinner();
    if (winner) {
      completeRaceWithWinner(winner, eventLines);
      return;
    }

    updateStatus(eventLines[eventLines.length - 1]);
  }

  function scheduleAutoRaceTurn() {
    if (state.isTutorialActive || !state.isRacing || state.winnerRacerId || !autoFlipEnabled) {
      return;
    }
    clearAutoRaceTimer();
    autoRaceTimerId = window.setTimeout(() => {
      autoRaceTimerId = 0;
      runRaceTurn();
      if (state.isRacing && !state.winnerRacerId) {
        scheduleAutoRaceTurn();
      }
    }, autoFlipIntervalMs);
  }

  function runInstantRace() {
    let guard = 0;
    while (!state.winnerRacerId && guard < 600 && isActiveScreen()) {
      runRaceTurn();
      guard += 1;
    }

    if (!state.winnerRacerId) {
      state.isRacing = false;
      setActionButton({
        label: resetButtonLabel,
        disabled: false,
      });
      updateStatus("Instant race ended with no winner. Reset and try again.");
    }
  }

  function patchSetting(key, value) {
    state.settings[key] = value;
    applyRuntimeSettings();
    if (typeof onSettingsChange === "function") {
      onSettingsChange({
        [key]: value,
      });
    }
  }

  async function startRaceFlow({ allowDuringTutorial = false } = {}) {
    if ((state.isTutorialActive && !allowDuringTutorial) || state.hasRaceStarted || state.winnerRacerId) {
      return;
    }

    state.hasRaceStarted = true;
    setActionButton({
      label: "STARTING...",
      disabled: true,
    });
    updateStatus("Race lights...");

    const sequenceCompleted = await runStartLightsSequence();
    if (!sequenceCompleted || !isActiveScreen()) {
      return;
    }

    state.isRacing = true;
    if (state.settings.instantWinEnabled) {
      updateStatus("Instant Win enabled. Resolving race...");
      runInstantRace();
      return;
    }

    if (autoFlipEnabled) {
      setActionButton({
        label: "RACING...",
        disabled: true,
      });
      updateStatus("Race started. Auto flipping cards.");
      scheduleAutoRaceTurn();
      return;
    }

    setActionButton({
      label: flipButtonLabel,
      disabled: false,
    });
    updateStatus("Race started. Tap RACE to flip.");
  }

  function buildGuidedTutorialSteps(profileMenu) {
    const stepText = config?.guidedTutorial?.steps || {};
    return [
      {
        text: String(stepText.openMenu || "Tap the profile menu button in the top card."),
        target: () => profile.menuButton,
        event: "click",
      },
      {
        text: String(stepText.openSettings || "Tap Settings in the menu."),
        target: () => profileMenu.refs.settingsButton,
        event: "click",
      },
      {
        text: String(
          stepText.toggleAnimations || "Toggle Dog Animations to learn this control.",
        ),
        target: () => profileMenu.refs.toggleInputs.get("animationsEnabled"),
        event: "change",
      },
      {
        text: String(stepText.toggleSound || "Toggle Sound on/off."),
        target: () => profileMenu.refs.toggleInputs.get("soundEnabled"),
        event: "change",
      },
      {
        text: String(stepText.toggleInstantWin || "Toggle Instant Win on/off."),
        target: () => profileMenu.refs.toggleInputs.get("instantWinEnabled"),
        event: "change",
      },
      {
        text: String(stepText.backFromSettings || "Tap Back to return to the main menu."),
        target: () => profileMenu.refs.settingsBackButton,
        event: "click",
      },
      {
        text: String(stepText.resumeGame || "Tap Resume to return to the race screen."),
        target: () => profileMenu.refs.resumeButton,
        event: "click",
      },
      {
        text: String(stepText.startRace || "Tap RACE to run the start lights and begin auto race."),
        target: () => actionButton,
        event: "click",
      },
    ];
  }

  const profileMenu = createProfileMenu({
    config: config?.profileMenu,
    settings: state.settings,
    canInteract: (element) => canInteractForTutorial(element),
    onSettingChange: (key, nextValue) => {
      patchSetting(key, Boolean(nextValue));

      if (key === "instantWinEnabled" && Boolean(nextValue) && state.isRacing && !state.winnerRacerId) {
        clearAutoRaceTimer();
        runInstantRace();
      }
    },
    onTutorialStart: () => {
      clearAutoRaceTimer();
      state.isRacing = false;
      resetRace({
        autoStart: false,
      });
      profileMenu.close();
      state.isTutorialActive = true;
      setActionButton({
        label: flipButtonLabel,
        disabled: false,
      });
      updateStatus("Tutorial mode active.");

      tutorialController.start({
        steps: buildGuidedTutorialSteps(profileMenu),
        onComplete: () => {
          state.isTutorialActive = false;
          markTutorialCompleted();
          updateStatus("Tutorial complete. Race started.");
        },
        onSkip: () => {
          state.isTutorialActive = false;
          updateStatus("Tutorial skipped. Open Menu > Tutorial anytime.");
        },
      });
    },
  });

  profile.menuButton.addEventListener("click", () => {
    if (!canInteractForTutorial(profile.menuButton)) {
      return;
    }
    profileMenu.open();
    tutorialController.refreshTargetRing();
  });

  actionButton.addEventListener("click", () => {
    if (state.isTutorialActive && !tutorialController.isExpectedTarget(actionButton)) {
      return;
    }

    if (state.isTutorialActive && tutorialController.isExpectedTarget(actionButton)) {
      state.isTutorialActive = false;
    }

    if (state.winnerRacerId) {
      resetRace({
        autoStart: false,
      });
      return;
    }

    if (!state.hasRaceStarted) {
      startRaceFlow({
        allowDuringTutorial: true,
      });
      return;
    }

    if (!autoFlipEnabled && state.isRacing) {
      runRaceTurn();
    }
  });

  screen.append(
    profile.element,
    title,
    board,
    checkpointRow,
    drawZone,
    controls,
    fxLayer,
    startOverlay.element,
    profileMenu.element,
    tutorialOverlay.element,
  );
  container.appendChild(screen);

  applyRuntimeSettings();
  renderLanes();
  updateStatus("Race ready.");

  return {
    element: screen,
    resetRace,
    dispose() {
      isDisposed = true;
      clearAutoRaceTimer();
      tutorialController.stop("skip");
    },
  };
}
