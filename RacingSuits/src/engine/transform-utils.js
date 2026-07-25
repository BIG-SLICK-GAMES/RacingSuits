const ZERO_VECTOR = Object.freeze({ x: 0, y: 0, z: 0 });

export function normalizeVector(value) {
  return {
    x: Number.isFinite(value?.x) ? value.x : ZERO_VECTOR.x,
    y: Number.isFinite(value?.y) ? value.y : ZERO_VECTOR.y,
    z: Number.isFinite(value?.z) ? value.z : ZERO_VECTOR.z,
  };
}

export function normalizeTransform(transform) {
  return {
    position: normalizeVector(transform?.position),
    scale: normalizeVector(transform?.scale),
    rotate: normalizeVector(transform?.rotate),
  };
}

export function toRenderableScale(scaleValue) {
  return scaleValue === 0 ? 1 : scaleValue;
}

export function toCssTransform(transform) {
  const normalized = normalizeTransform(transform);
  const scaleX = toRenderableScale(normalized.scale.x);
  const scaleY = toRenderableScale(normalized.scale.y);
  return `scale(${scaleX}, ${scaleY}) rotate(${normalized.rotate.z}deg)`;
}

export function degreesToRadians(degrees) {
  return (degrees * Math.PI) / 180;
}
