import { enforceTouchTarget } from "../engine/mobile-rules.js";
import { normalizeTransform, toCssTransform } from "../engine/transform-utils.js";

function applyElementTransform(element, transformConfig) {
  const transform = normalizeTransform(transformConfig);
  const hasOffset = transform.position.x !== 0 || transform.position.y !== 0;
  if (hasOffset) {
    element.style.position = "relative";
    element.style.left = `${transform.position.x}px`;
    element.style.top = `${transform.position.y}px`;
  }
  element.style.transform = toCssTransform(transform);
}

export function createBottomMenu({ container, menuConfig, minTouchTargetPx, onAction }) {
  container.replaceChildren();

  const menuElement = document.createElement("nav");
  menuElement.className = "bottom-menu";
  menuElement.setAttribute("role", "navigation");
  menuElement.setAttribute("aria-label", "Game bottom menu");

  applyElementTransform(menuElement, menuConfig?.transform);

  if (menuConfig?.size?.width > 0) {
    menuElement.style.width = `${menuConfig.size.width}px`;
  }
  if (menuConfig?.size?.height > 0) {
    menuElement.style.height = `${menuConfig.size.height}px`;
  }

  const buttonDefinitions = Array.isArray(menuConfig?.buttons) ? menuConfig.buttons : [];

  buttonDefinitions.forEach((buttonConfig) => {
    const button = document.createElement("button");
    button.className = "bottom-menu__button";
    button.type = "button";
    button.id = buttonConfig.id;
    button.textContent = buttonConfig.label || "Action";
    button.title = buttonConfig.description || buttonConfig.label || "Action";

    enforceTouchTarget(button, minTouchTargetPx);
    applyElementTransform(button, buttonConfig.transform);

    if (buttonConfig?.size?.width > 0) {
      button.style.width = `${buttonConfig.size.width}px`;
    }
    if (buttonConfig?.size?.height > 0) {
      button.style.height = `${buttonConfig.size.height}px`;
    }

    button.addEventListener("click", () => {
      if (typeof onAction === "function") {
        onAction(buttonConfig.action, buttonConfig);
      }
    });

    menuElement.appendChild(button);
  });

  container.appendChild(menuElement);
  return menuElement;
}
