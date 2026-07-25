import { normalizeTransform, toCssTransform } from "../engine/transform-utils.js";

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

function buildCardDefinitions(configCards) {
  const cards = Array.isArray(configCards) ? [...configCards] : [];
  while (cards.length < 4) {
    const cardNumber = cards.length + 1;
    cards.push({
      id: `select_racer_card_${cardNumber}`,
      label: `Racer ${cardNumber}`,
      imagePath: "",
      transform: {
        position: { x: 0, y: 0, z: 0 },
        scale: { x: 0, y: 0, z: 0 },
        rotate: { x: 0, y: 0, z: 0 },
      },
      size: { width: 0, height: 0 },
    });
  }
  return cards.slice(0, 4);
}

function normalizeBetValues(valueList) {
  const parsed = Array.isArray(valueList)
    ? valueList
        .map((value) => Number(value))
        .filter((value) => Number.isFinite(value) && value > 0)
    : [];

  return parsed.length ? parsed : [5, 10, 25, 50, 100, 250, 500];
}

function formatCurrency(value) {
  const numericValue = Number(value);
  if (!Number.isFinite(numericValue)) {
    return "$0";
  }
  return `$${numericValue.toLocaleString("en-US")}`;
}

function startVideoOverlayOnce({ videoShell, overlayVideo }) {
  let poppedOut = false;

  function popOut() {
    if (poppedOut) {
      return;
    }
    poppedOut = true;
    videoShell.classList.remove("is-pop-in", "is-visible");
    videoShell.classList.add("is-pop-out");
  }

  function popInAndPlay() {
    videoShell.classList.remove("is-hidden", "is-pop-out");
    videoShell.classList.add("is-pop-in");
    overlayVideo.currentTime = 0;

    const playbackAttempt = overlayVideo.play();
    if (playbackAttempt && typeof playbackAttempt.catch === "function") {
      playbackAttempt.catch(() => {
        setTimeout(popOut, 1000);
      });
    }
  }

  videoShell.addEventListener("animationend", (event) => {
    if (event.animationName === "selectVideoPopIn") {
      videoShell.classList.remove("is-pop-in");
      videoShell.classList.add("is-visible");
    }
    if (event.animationName === "selectVideoPopOut") {
      videoShell.classList.remove("is-pop-out");
      videoShell.classList.add("is-hidden");
    }
  });

  overlayVideo.addEventListener("ended", popOut, { once: true });
  overlayVideo.addEventListener(
    "error",
    () => {
      videoShell.classList.add("is-hidden");
    },
    { once: true },
  );

  if (overlayVideo.readyState >= 2) {
    popInAndPlay();
  } else {
    overlayVideo.addEventListener("loadeddata", popInAndPlay, { once: true });
  }
}

function createUserProfile({ config }) {
  const chipsValue = Number(config?.chips);
  const chips = Number.isFinite(chipsValue) && chipsValue >= 0 ? Math.floor(chipsValue) : 500;
  const playerName = config?.name || "Player 1";

  const profile = document.createElement("section");
  profile.className = "user-profile";
  profile.id = config?.id || "select_racer_user_profile";
  applyTransform(profile, config?.transform);

  const avatar = document.createElement("div");
  avatar.className = "user-profile__avatar";
  avatar.textContent = config?.avatarText || "P1";

  const info = document.createElement("div");
  info.className = "user-profile__info";

  const name = document.createElement("p");
  name.className = "user-profile__name";
  name.textContent = playerName;

  const chipsLabel = document.createElement("p");
  chipsLabel.className = "user-profile__chips";
  chipsLabel.textContent = `${formatCurrency(chips)} chips`;

  info.append(name, chipsLabel);
  profile.append(avatar, info);

  return {
    element: profile,
    chips,
    playerName,
  };
}

function createAntePanel({ config, onAnteSelectionChange }) {
  const panel = document.createElement("section");
  panel.className = "ante-panel";
  panel.id = config?.id || "select_racer_ante_system";
  applyTransform(panel, config?.transform);

  if (config?.size?.width > 0) {
    panel.style.width = `${config.size.width}px`;
  }
  if (config?.size?.height > 0) {
    panel.style.height = `${config.size.height}px`;
  }

  const title = document.createElement("h2");
  title.className = "ante-panel__title";
  title.textContent = config?.title || "Set Ante";

  const selectedLabel = document.createElement("p");
  selectedLabel.className = "ante-panel__selected";
  selectedLabel.textContent = "Selected Ante: --";

  const sliderRow = document.createElement("div");
  sliderRow.className = "ante-slider";
  applyTransform(sliderRow, config?.slider?.transform);

  const slider = document.createElement("input");
  slider.className = "ante-slider__input";
  slider.type = "range";

  const betValues = normalizeBetValues(config?.betValues);
  slider.min = "0";
  slider.max = String(Math.max(0, betValues.length - 1));
  slider.step = "1";

  const defaultBetValue = Number(config?.defaultBet);
  const defaultIndex = Number.isFinite(defaultBetValue) ? betValues.indexOf(defaultBetValue) : -1;
  slider.value = defaultIndex >= 0 ? String(defaultIndex) : "0";

  const minLabel = document.createElement("span");
  minLabel.className = "ante-slider__edge";
  minLabel.textContent = formatCurrency(betValues[0]);

  const maxLabel = document.createElement("span");
  maxLabel.className = "ante-slider__edge";
  maxLabel.textContent = formatCurrency(betValues[betValues.length - 1]);

  sliderRow.append(minLabel, slider, maxLabel);

  const status = document.createElement("p");
  status.className = "ante-panel__status";
  status.textContent = "Move the slider to choose your ante.";

  let hasUserSelectedAnte = false;
  let selectedAnteValue = null;

  function updateSelection(markAsUserSelected) {
    const index = Number(slider.value);
    const safeIndex = Number.isFinite(index) ? Math.max(0, Math.min(betValues.length - 1, index)) : 0;
    selectedAnteValue = betValues[safeIndex];

    if (markAsUserSelected) {
      hasUserSelectedAnte = true;
    }

    if (hasUserSelectedAnte) {
      selectedLabel.textContent = `Selected Ante: ${formatCurrency(selectedAnteValue)}`;
      status.textContent = "Ante selected. Choose racer and press RACE.";
      panel.dataset.selectedAnte = String(selectedAnteValue);
      if (typeof onAnteSelectionChange === "function") {
        onAnteSelectionChange(selectedAnteValue, true);
      }
    } else {
      selectedLabel.textContent = "Selected Ante: --";
      panel.dataset.selectedAnte = "";
      if (typeof onAnteSelectionChange === "function") {
        onAnteSelectionChange(null, false);
      }
    }
  }

  slider.addEventListener("input", () => {
    updateSelection(true);
  });

  updateSelection(defaultIndex >= 0);

  panel.append(title, selectedLabel, sliderRow, status);
  return panel;
}

function createRaceActionPanel({ label }) {
  const panel = document.createElement("section");
  panel.className = "race-action-panel";

  const status = document.createElement("p");
  status.className = "race-action-panel__status";
  status.textContent = "Select a racer and ante to enable RACE.";

  const button = document.createElement("button");
  button.type = "button";
  button.className = "race-action-panel__button";
  button.textContent = label || "RACE";
  button.disabled = true;

  panel.append(status, button);

  return {
    element: panel,
    button,
    setStatus(text) {
      status.textContent = text;
    },
    setEnabled(enabled) {
      button.disabled = !enabled;
    },
  };
}

export function showSelectRacerScreen({ container, config }) {
  container.replaceChildren();
  container.classList.add("is-active");

  const screen = document.createElement("section");
  screen.className = "select-racer-screen";
  screen.id = config?.id || "screen_select_racer";
  screen.setAttribute("aria-label", "Select racer screen");
  applyTransform(screen, config?.transform);

  const userProfile = createUserProfile({
    config: config?.userProfile,
  });

  const videoShell = document.createElement("div");
  videoShell.className = "select-racer-video-circle-shell is-hidden";
  videoShell.id = config?.overlayVideoCircle?.id || "screen_select_racer_video_circle";

  const circleSizePxValue = Number(config?.overlayVideoCircle?.sizePx);
  const circleSizePx = Number.isFinite(circleSizePxValue) && circleSizePxValue > 0 ? circleSizePxValue : 228;
  videoShell.style.width = `${circleSizePx}px`;
  videoShell.style.height = `${circleSizePx}px`;

  const borderPxValue = Number(config?.overlayVideoCircle?.borderPx);
  const borderPx = Number.isFinite(borderPxValue) && borderPxValue >= 0 ? borderPxValue : 2;
  videoShell.style.borderWidth = `${borderPx}px`;

  const overlayVideo = document.createElement("video");
  overlayVideo.className = "select-racer-video-circle";
  overlayVideo.playsInline = true;
  overlayVideo.muted = true;
  overlayVideo.autoplay = false;
  overlayVideo.loop = false;
  overlayVideo.preload = "auto";

  const overlayVideoPath = String(config?.overlayVideoCircle?.videoPath || "").trim();
  if (overlayVideoPath) {
    overlayVideo.src = overlayVideoPath;
    startVideoOverlayOnce({ videoShell, overlayVideo });
  } else {
    videoShell.classList.add("is-hidden");
  }

  videoShell.appendChild(overlayVideo);

  const title = document.createElement("h1");
  title.className = "select-racer-title";
  title.textContent = config?.title || "Select Racer";

  const cardGrid = document.createElement("div");
  cardGrid.className = "select-racer-grid";

  const raceActionPanel = createRaceActionPanel({
    label: config?.raceButtonLabel || "RACE",
  });

  let selectedRacerId = null;
  let selectedRacerLabel = "";
  let selectedAnteValue = null;

  function updateRaceButtonState() {
    const ready = Boolean(selectedRacerId) && Number.isFinite(selectedAnteValue) && selectedAnteValue > 0;
    raceActionPanel.setEnabled(ready);

    if (!ready) {
      raceActionPanel.setStatus("Select a racer and ante to enable RACE.");
      return;
    }

    raceActionPanel.setStatus(`Ready: ${selectedRacerLabel} for ${formatCurrency(selectedAnteValue)} ante.`);
  }

  const cardDefinitions = buildCardDefinitions(config?.cards);
  cardDefinitions.forEach((cardDefinition) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "select-racer-card";
    card.id = cardDefinition.id;
    applyTransform(card, cardDefinition.transform);

    if (cardDefinition?.size?.width > 0) {
      card.style.width = `${cardDefinition.size.width}px`;
    }
    if (cardDefinition?.size?.height > 0) {
      card.style.height = `${cardDefinition.size.height}px`;
    }

    const cardImage = document.createElement("img");
    cardImage.className = "select-racer-card-image";
    cardImage.alt = cardDefinition.label || "Racer card";

    const cardImagePath = String(cardDefinition.imagePath || "").trim();
    const fallback = document.createElement("div");
    fallback.className = "select-racer-card-fallback";
    fallback.textContent = cardDefinition.label || "Racer";

    if (cardImagePath) {
      cardImage.src = cardImagePath;
    } else {
      fallback.classList.add("is-visible");
      cardImage.style.visibility = "hidden";
    }

    cardImage.addEventListener("error", () => {
      fallback.classList.add("is-visible");
      cardImage.style.visibility = "hidden";
    });

    const cardLabel = document.createElement("div");
    cardLabel.className = "select-racer-card-label";
    cardLabel.textContent = cardDefinition.label || "Racer";

    card.append(cardImage, fallback, cardLabel);
    card.addEventListener("click", () => {
      const selectedCard = cardGrid.querySelector(".select-racer-card.is-selected");
      if (selectedCard) {
        selectedCard.classList.remove("is-selected");
      }
      card.classList.add("is-selected");
      selectedRacerId = cardDefinition.id;
      selectedRacerLabel = cardDefinition.label || "Racer";
      updateRaceButtonState();
    });

    cardGrid.appendChild(card);
  });

  const antePanel = createAntePanel({
    config: config?.anteSystem,
    onAnteSelectionChange: (value, selected) => {
      selectedAnteValue = selected ? value : null;
      updateRaceButtonState();
    },
  });

  raceActionPanel.button.addEventListener("click", () => {
    if (!(selectedRacerId && Number.isFinite(selectedAnteValue) && selectedAnteValue > 0)) {
      return;
    }

    raceActionPanel.setStatus(`Race queued: ${selectedRacerLabel} with ${formatCurrency(selectedAnteValue)} ante.`);

    screen.dispatchEvent(
      new CustomEvent("race-ready", {
        bubbles: true,
        detail: {
          racerId: selectedRacerId,
          racerLabel: selectedRacerLabel,
          ante: selectedAnteValue,
          chips: userProfile.chips,
          playerName: userProfile.playerName,
        },
      }),
    );
  });

  screen.append(userProfile.element, videoShell, title, cardGrid, antePanel, raceActionPanel.element);
  container.appendChild(screen);
  updateRaceButtonState();
}
