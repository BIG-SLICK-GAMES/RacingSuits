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

function toPositiveInt(value, fallback, min = 1, max = 300) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return fallback;
  }
  return Math.max(min, Math.min(max, Math.floor(parsed)));
}

function createConfettiLayer({ pieceCount, groundOnly }) {
  const layer = document.createElement("div");
  layer.className = groundOnly ? "race-result-confetti is-ground" : "race-result-confetti is-fall";

  for (let index = 0; index < pieceCount; index += 1) {
    const piece = document.createElement("span");
    piece.className = "race-result-confetti__piece";
    piece.style.setProperty("--confetti-x", `${Math.random() * 100}%`);
    piece.style.setProperty("--confetti-size", `${5 + Math.random() * 8}px`);
    piece.style.setProperty("--confetti-rotate", `${Math.random() * 360}deg`);
    piece.style.setProperty("--confetti-hue", `${Math.floor(Math.random() * 360)}deg`);
    piece.style.setProperty("--confetti-delay", `${Math.random() * 0.85}s`);
    piece.style.setProperty("--confetti-duration", `${1.45 + Math.random() * 1.25}s`);
    piece.style.setProperty("--confetti-floor-y", `${82 + Math.random() * 14}%`);
    layer.appendChild(piece);
  }

  return layer;
}

export function showRaceResultScreen({ container, config, result, onReplay }) {
  if (!container) {
    throw new Error("Missing race result container.");
  }

  container.replaceChildren();
  container.classList.add("is-active");

  const playerWon = Boolean(result?.playerWon);
  const titleText = playerWon
    ? String(config?.winTitle || "WINNER")
    : String(config?.loseTitle || "TOUGH LOSS");
  const subtitleText = playerWon
    ? String(config?.winSubtitle || "Your racer takes the trophy while the crowd goes wild.")
    : String(config?.loseSubtitle || "Your racer is disappointed and the confetti has settled.");

  const screen = document.createElement("section");
  screen.className = `race-result-screen ${playerWon ? "is-win" : "is-lose"}`;
  screen.id = config?.id || "screen_race_result";
  screen.setAttribute("aria-label", "Race result screen");
  applyTransform(screen, config?.transform);

  const crowd = document.createElement("div");
  crowd.className = "race-result-crowd";
  crowd.id = config?.crowd?.id || "race_result_crowd";
  applyTransform(crowd, config?.crowd?.transform);

  const confetti = createConfettiLayer({
    pieceCount: toPositiveInt(config?.confettiPieces, 28, 8, 80),
    groundOnly: !playerWon,
  });

  const title = document.createElement("h1");
  title.className = "race-result-title";
  title.textContent = titleText;

  const subtitle = document.createElement("p");
  subtitle.className = "race-result-subtitle";
  subtitle.textContent = subtitleText;

  const heroWrap = document.createElement("div");
  heroWrap.className = "race-result-hero";
  heroWrap.id = config?.hero?.id || "race_result_hero";
  applyTransform(heroWrap, config?.hero?.transform);

  if (config?.hero?.size?.width > 0) {
    heroWrap.style.width = `${config.hero.size.width}px`;
  }
  if (config?.hero?.size?.height > 0) {
    heroWrap.style.height = `${config.hero.size.height}px`;
  }

  const heroImage = document.createElement("img");
  heroImage.className = "race-result-hero__image";
  heroImage.alt = playerWon ? "Winning racer with trophy" : "Losing racer looking sad";
  heroImage.decoding = "async";
  heroImage.loading = "eager";

  const resolvedHeroPath = playerWon
    ? String(result?.winnerImagePath || config?.hero?.imagePath || "").trim()
    : String(
        result?.selectedRacerImagePath ||
          result?.winnerImagePath ||
          config?.hero?.imagePath ||
          "",
      ).trim();

  if (resolvedHeroPath) {
    heroImage.src = resolvedHeroPath;
  } else {
    heroImage.classList.add("is-hidden");
  }

  const heroFallback = document.createElement("div");
  heroFallback.className = "race-result-hero__fallback";
  heroFallback.textContent = playerWon ? "WIN" : "LOSE";
  if (!resolvedHeroPath) {
    heroFallback.classList.add("is-visible");
  }

  heroImage.addEventListener("error", () => {
    heroImage.classList.add("is-hidden");
    heroFallback.classList.add("is-visible");
  });

  heroWrap.append(heroImage, heroFallback);

  if (playerWon) {
    const trophy = document.createElement("div");
    trophy.className = "race-result-trophy";
    trophy.id = config?.trophy?.id || "race_result_trophy";
    trophy.textContent = String(config?.trophy?.icon || "TROPHY");
    applyTransform(trophy, config?.trophy?.transform);
    heroWrap.appendChild(trophy);
  } else {
    const sadBadge = document.createElement("div");
    sadBadge.className = "race-result-sad";
    sadBadge.textContent = ":(";
    heroWrap.appendChild(sadBadge);
  }

  const winnerLabel = document.createElement("p");
  winnerLabel.className = "race-result-winner";
  winnerLabel.textContent = `Winner: ${String(result?.winnerLabel || "Racer")}`;

  const replayButton = document.createElement("button");
  replayButton.type = "button";
  replayButton.className = "race-result-replay";
  replayButton.textContent = String(config?.replayButtonLabel || "RACE AGAIN");
  replayButton.addEventListener("click", () => {
    if (typeof onReplay === "function") {
      onReplay({
        ...result,
      });
    }
  });

  screen.append(crowd, confetti, title, subtitle, heroWrap, winnerLabel, replayButton);
  container.appendChild(screen);

  return {
    element: screen,
  };
}
