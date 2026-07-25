import { enforceTouchTarget } from "../engine/mobile-rules.js";
import { normalizeTransform, toCssTransform } from "../engine/transform-utils.js";

function applyPanelTransform(panelElement, panelConfig) {
  const transform = normalizeTransform(panelConfig?.transform);
  const hasOffset = transform.position.x !== 0 || transform.position.y !== 0;
  if (hasOffset) {
    panelElement.style.position = "relative";
    panelElement.style.left = `${transform.position.x}px`;
    panelElement.style.top = `${transform.position.y}px`;
  }
  panelElement.style.transform = toCssTransform(transform);
}

export function createPlayerInputPanel({ container, config, minTouchTargetPx, onSubmit }) {
  const panel = document.createElement("section");
  panel.className = "ui-panel";
  panel.id = config?.id || "player-input-panel";

  applyPanelTransform(panel, config);

  if (config?.size?.width > 0) {
    panel.style.width = `${config.size.width}px`;
  }
  if (config?.size?.height > 0) {
    panel.style.height = `${config.size.height}px`;
  }

  const title = document.createElement("h2");
  title.className = "ui-panel__title";
  title.textContent = "Player";
  panel.appendChild(title);

  const form = document.createElement("form");
  form.className = "player-input-form";

  const input = document.createElement("input");
  input.type = "text";
  input.maxLength = 24;
  input.placeholder = config?.placeholderText || "Player Name";
  input.autocomplete = "off";
  input.enterKeyHint = "done";
  enforceTouchTarget(input, minTouchTargetPx);

  const submitButton = document.createElement("button");
  submitButton.type = "submit";
  submitButton.textContent = config?.submitLabel || "Set";
  enforceTouchTarget(submitButton, minTouchTargetPx);

  form.append(input, submitButton);
  panel.appendChild(form);
  container.appendChild(panel);

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const value = input.value.trim();
    if (!value) {
      return;
    }
    if (typeof onSubmit === "function") {
      onSubmit(value);
    }
    input.blur();
  });

  return {
    element: panel,
    setPlayerName(name) {
      input.value = String(name || "");
    },
  };
}
