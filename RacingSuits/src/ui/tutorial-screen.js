import { normalizeTransform, toCssTransform } from "../engine/transform-utils.js";

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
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

function setStepVisualState(circles, activeIndex) {
  circles.forEach((circle, index) => {
    circle.classList.toggle("is-active", index === activeIndex);
    circle.classList.toggle("is-complete", index < activeIndex);
    circle.disabled = index !== activeIndex;
  });
}

function toPercent(value) {
  return `${Math.max(0, Math.min(100, value))}%`;
}

function formatStepCounter(stepNumber, totalSteps) {
  return `Step ${stepNumber} / ${totalSteps}`;
}

export function showTutorialScreen({
  container,
  config,
  onComplete,
  onSkip,
}) {
  if (!container) {
    throw new Error("Missing tutorial container.");
  }

  container.replaceChildren();
  container.classList.add("is-active");

  const titleText = String(config?.title || "Interactive Tutorial");
  const subtitleText = String(
    config?.subtitle ||
      "Follow each glowing circle, run the test race, and then jump into the full game.",
  );
  const skipLabel = String(config?.skipLabel || "Skip");
  const finishLabel = String(config?.finishLabel || "Start Game");
  const testLength = Number.isFinite(config?.testPlay?.trackLength)
    ? Math.max(4, Math.min(16, Math.floor(config.testPlay.trackLength)))
    : 8;
  const testStepMs = Number.isFinite(config?.testPlay?.stepMs)
    ? Math.max(90, Math.min(1200, Math.floor(config.testPlay.stepMs)))
    : 250;
  const racerNames = Array.isArray(config?.testPlay?.racers) && config.testPlay.racers.length
    ? config.testPlay.racers.slice(0, 4).map((name, index) => String(name || `Racer ${index + 1}`))
    : ["Hearts", "Clubs", "Diamonds", "Spades"];

  const root = document.createElement("section");
  root.className = "tutorial-screen";
  root.id = config?.id || "screen_tutorial";
  root.setAttribute("aria-label", "Interactive tutorial");
  applyTransform(root, config?.transform);

  const shell = document.createElement("div");
  shell.className = "tutorial-shell";

  const header = document.createElement("header");
  header.className = "tutorial-header";

  const title = document.createElement("h1");
  title.className = "tutorial-title";
  title.textContent = titleText;

  const subtitle = document.createElement("p");
  subtitle.className = "tutorial-subtitle";
  subtitle.textContent = subtitleText;

  const stepCounter = document.createElement("p");
  stepCounter.className = "tutorial-step-counter";

  const skipButton = document.createElement("button");
  skipButton.type = "button";
  skipButton.className = "tutorial-skip";
  skipButton.textContent = skipLabel;
  skipButton.addEventListener("click", () => {
    if (typeof onSkip === "function") {
      onSkip();
    }
  });

  header.append(title, subtitle, stepCounter, skipButton);

  const stage = document.createElement("section");
  stage.className = "tutorial-stage";

  const circlesRow = document.createElement("div");
  circlesRow.className = "tutorial-circles";

  const menuCircle = document.createElement("button");
  menuCircle.type = "button";
  menuCircle.className = "tutorial-circle";
  menuCircle.textContent = String(config?.circles?.menu || "MENU");

  const settingsCircle = document.createElement("button");
  settingsCircle.type = "button";
  settingsCircle.className = "tutorial-circle";
  settingsCircle.textContent = String(config?.circles?.settings || "SETTINGS");

  const raceCircle = document.createElement("button");
  raceCircle.type = "button";
  raceCircle.className = "tutorial-circle";
  raceCircle.textContent = String(config?.circles?.testRace || "TEST RACE");

  const circles = [menuCircle, settingsCircle, raceCircle];
  circlesRow.append(...circles);

  const instruction = document.createElement("p");
  instruction.className = "tutorial-instruction";

  const settingPreview = document.createElement("p");
  settingPreview.className = "tutorial-setting-preview";
  settingPreview.textContent = "Preview: Instant Win OFF";

  const miniTrack = document.createElement("div");
  miniTrack.className = "tutorial-mini-track";

  const miniRows = racerNames.map((name, index) => {
    const row = document.createElement("div");
    row.className = "tutorial-mini-track__row";

    const label = document.createElement("span");
    label.className = "tutorial-mini-track__label";
    label.textContent = name;

    const bar = document.createElement("div");
    bar.className = "tutorial-mini-track__bar";
    bar.style.gridTemplateColumns = `repeat(${testLength}, minmax(0, 1fr))`;

    for (let lane = 0; lane < testLength; lane += 1) {
      const cell = document.createElement("span");
      cell.className = "tutorial-mini-track__cell";
      bar.appendChild(cell);
    }

    const token = document.createElement("span");
    token.className = "tutorial-mini-track__token";
    token.style.top = "50%";
    token.style.left = "0%";

    row.append(label, bar, token);
    miniTrack.appendChild(row);

    return {
      index,
      name,
      row,
      bar,
      token,
      progress: 0,
    };
  });

  const footer = document.createElement("footer");
  footer.className = "tutorial-footer";

  const continueButton = document.createElement("button");
  continueButton.type = "button";
  continueButton.className = "tutorial-continue";
  continueButton.textContent = finishLabel;
  continueButton.disabled = true;
  continueButton.addEventListener("click", () => {
    if (typeof onComplete === "function") {
      onComplete();
    }
  });
  footer.appendChild(continueButton);

  stage.append(circlesRow, instruction, settingPreview, miniTrack);
  shell.append(header, stage, footer);
  root.appendChild(shell);
  container.appendChild(root);

  let stepIndex = 0;
  let testPlayComplete = false;
  let busy = false;

  const steps = [
    {
      instruction: "Tap the first circle to learn where the profile menu lives.",
      action: async () => {
        await delay(120);
      },
    },
    {
      instruction: "Tap settings to preview toggling Instant Win.",
      action: async () => {
        settingPreview.textContent = "Preview: Instant Win ON";
        settingPreview.classList.add("is-active");
        await delay(240);
      },
    },
    {
      instruction: "Tap test race to run a guided auto-race demo.",
      action: async () => {
        if (testPlayComplete) {
          return;
        }

        miniRows.forEach((row) => {
          row.progress = 0;
          row.token.style.left = "0%";
          row.row.classList.remove("is-leading");
          Array.from(row.bar.children).forEach((cell) => {
            cell.classList.remove("is-lit");
          });
        });

        let winner = null;
        let guard = 0;
        while (!winner && guard < 300) {
          guard += 1;
          const chosenRow = miniRows[Math.floor(Math.random() * miniRows.length)];
          chosenRow.progress = Math.min(testLength, chosenRow.progress + 1);
          const progressPercent = (chosenRow.progress / testLength) * 100;
          chosenRow.token.style.left = toPercent(progressPercent);
          const cells = Array.from(chosenRow.bar.children);
          for (let index = 0; index < chosenRow.progress; index += 1) {
            cells[index]?.classList.add("is-lit");
          }
          miniRows.forEach((row) => row.row.classList.remove("is-leading"));
          chosenRow.row.classList.add("is-leading");

          if (chosenRow.progress >= testLength) {
            winner = chosenRow;
            break;
          }
          await delay(testStepMs);
        }

        if (winner) {
          instruction.textContent = `${winner.name} wins the test race. Tutorial complete.`;
        }
        testPlayComplete = true;
      },
    },
  ];

  function syncStepUi() {
    const totalSteps = steps.length + 1;
    stepCounter.textContent = formatStepCounter(Math.min(stepIndex + 1, totalSteps), totalSteps);

    if (stepIndex >= steps.length) {
      setStepVisualState(circles, steps.length);
      instruction.textContent = "Great. Press Start Game when you're ready.";
      continueButton.disabled = false;
      return;
    }

    continueButton.disabled = true;
    instruction.textContent = steps[stepIndex].instruction;
    setStepVisualState(circles, stepIndex);
  }

  async function advanceFromStep(clickedIndex) {
    if (busy || clickedIndex !== stepIndex || stepIndex >= steps.length) {
      return;
    }
    busy = true;
    circles.forEach((circle) => {
      circle.disabled = true;
    });
    try {
      await steps[stepIndex].action();
      stepIndex += 1;
      syncStepUi();
    } finally {
      busy = false;
    }
  }

  menuCircle.addEventListener("click", () => {
    advanceFromStep(0);
  });
  settingsCircle.addEventListener("click", () => {
    advanceFromStep(1);
  });
  raceCircle.addEventListener("click", () => {
    advanceFromStep(2);
  });

  syncStepUi();

  return {
    element: root,
  };
}
