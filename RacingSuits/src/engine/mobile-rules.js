const ABSOLUTE_MIN_TOUCH_TARGET = 44;

function parsePixels(value) {
  const parsed = Number.parseFloat(String(value || "").replace("px", ""));
  return Number.isFinite(parsed) ? parsed : 0;
}

export function normalizeMinTouchTarget(value) {
  const requested = Number.isFinite(value) ? value : ABSOLUTE_MIN_TOUCH_TARGET;
  return Math.max(ABSOLUTE_MIN_TOUCH_TARGET, requested);
}

export function validateMobileRules(designDoc) {
  const warnings = [];
  const errors = [];

  const orientation = designDoc?.mobileRules?.orientation;
  if (!["portrait", "landscape", "auto"].includes(orientation)) {
    errors.push("mobileRules.orientation must be portrait, landscape, or auto.");
  }

  const targetFps = designDoc?.mobileRules?.targetFps;
  if (!Number.isFinite(targetFps) || targetFps <= 0) {
    errors.push("mobileRules.targetFps must be a positive number.");
  }

  const minTouchTargetPx = designDoc?.mobileRules?.minTouchTargetPx;
  if (Number.isFinite(minTouchTargetPx) && minTouchTargetPx < ABSOLUTE_MIN_TOUCH_TARGET) {
    warnings.push(`mobileRules.minTouchTargetPx should be at least ${ABSOLUTE_MIN_TOUCH_TARGET}px.`);
  }

  return { warnings, errors };
}

export function getCurrentViewportOrientation() {
  return window.innerWidth > window.innerHeight ? "landscape" : "portrait";
}

export function applyOrientationState({ rootElement, desiredOrientation }) {
  const currentOrientation = getCurrentViewportOrientation();
  const orientationMode = ["portrait", "landscape", "auto"].includes(desiredOrientation)
    ? desiredOrientation
    : "auto";
  const mismatch = orientationMode !== "auto" && orientationMode !== currentOrientation;

  rootElement.dataset.orientation = currentOrientation;
  rootElement.dataset.orientationMode = orientationMode;
  rootElement.dataset.orientationMismatch = mismatch ? "true" : "false";

  document.documentElement.dataset.orientation = currentOrientation;
  document.documentElement.dataset.orientationMode = orientationMode;
  document.documentElement.dataset.orientationMismatch = mismatch ? "true" : "false";

  return {
    currentOrientation,
    orientationMode,
    mismatch,
  };
}

export function watchOrientationState({ rootElement, desiredOrientation, onChange }) {
  if (!rootElement) {
    return () => {};
  }

  const apply = () => {
    const state = applyOrientationState({ rootElement, desiredOrientation });
    if (typeof onChange === "function") {
      onChange(state);
    }
  };

  const mediaQuery = window.matchMedia("(orientation: landscape)");
  const mediaQueryHandler = () => apply();
  const resizeHandler = () => apply();

  apply();
  window.addEventListener("resize", resizeHandler, { passive: true });
  if (typeof mediaQuery.addEventListener === "function") {
    mediaQuery.addEventListener("change", mediaQueryHandler);
  } else if (typeof mediaQuery.addListener === "function") {
    mediaQuery.addListener(mediaQueryHandler);
  }

  return () => {
    window.removeEventListener("resize", resizeHandler);
    if (typeof mediaQuery.removeEventListener === "function") {
      mediaQuery.removeEventListener("change", mediaQueryHandler);
    } else if (typeof mediaQuery.removeListener === "function") {
      mediaQuery.removeListener(mediaQueryHandler);
    }
  };
}

export function enforceTouchTarget(element, minTouchTargetPx) {
  const targetSize = normalizeMinTouchTarget(minTouchTargetPx);
  element.style.minWidth = `${targetSize}px`;
  element.style.minHeight = `${targetSize}px`;
}

export function getSafeAreaInsets() {
  const rootStyle = getComputedStyle(document.documentElement);
  return {
    top: parsePixels(rootStyle.getPropertyValue("--safe-area-top")),
    right: parsePixels(rootStyle.getPropertyValue("--safe-area-right")),
    bottom: parsePixels(rootStyle.getPropertyValue("--safe-area-bottom")),
    left: parsePixels(rootStyle.getPropertyValue("--safe-area-left")),
  };
}

export function applyCustomSafeAreaPadding(padding) {
  const top = Number.isFinite(padding?.top) ? padding.top : 0;
  const right = Number.isFinite(padding?.right) ? padding.right : 0;
  const bottom = Number.isFinite(padding?.bottom) ? padding.bottom : 0;
  const left = Number.isFinite(padding?.left) ? padding.left : 0;

  const root = document.documentElement;
  root.style.setProperty("--custom-safe-area-top", `${top}px`);
  root.style.setProperty("--custom-safe-area-right", `${right}px`);
  root.style.setProperty("--custom-safe-area-bottom", `${bottom}px`);
  root.style.setProperty("--custom-safe-area-left", `${left}px`);
}
