export class InputSystem {
  constructor({ canvas }) {
    this.canvas = canvas;
    this.pointerState = {
      isDown: false,
      x: 0,
      y: 0,
    };
    this.pointerSubscribers = [];
    this.boundHandlers = {
      onPointerDown: (event) => this.handlePointerDown(event),
      onPointerMove: (event) => this.handlePointerMove(event),
      onPointerUp: () => this.handlePointerUp(),
    };
  }

  attach() {
    this.canvas.addEventListener("pointerdown", this.boundHandlers.onPointerDown, { passive: true });
    this.canvas.addEventListener("pointermove", this.boundHandlers.onPointerMove, { passive: true });
    window.addEventListener("pointerup", this.boundHandlers.onPointerUp, { passive: true });
    window.addEventListener("pointercancel", this.boundHandlers.onPointerUp, { passive: true });
  }

  detach() {
    this.canvas.removeEventListener("pointerdown", this.boundHandlers.onPointerDown);
    this.canvas.removeEventListener("pointermove", this.boundHandlers.onPointerMove);
    window.removeEventListener("pointerup", this.boundHandlers.onPointerUp);
    window.removeEventListener("pointercancel", this.boundHandlers.onPointerUp);
  }

  onPointerChange(subscriber) {
    if (typeof subscriber === "function") {
      this.pointerSubscribers.push(subscriber);
    }
  }

  getPointerState() {
    return { ...this.pointerState };
  }

  handlePointerDown(event) {
    const point = this.getCanvasPoint(event);
    this.pointerState.isDown = true;
    this.pointerState.x = point.x;
    this.pointerState.y = point.y;
    this.notifyPointerSubscribers();
  }

  handlePointerMove(event) {
    const point = this.getCanvasPoint(event);
    this.pointerState.x = point.x;
    this.pointerState.y = point.y;
    this.notifyPointerSubscribers();
  }

  handlePointerUp() {
    this.pointerState.isDown = false;
    this.notifyPointerSubscribers();
  }

  notifyPointerSubscribers() {
    const snapshot = this.getPointerState();
    this.pointerSubscribers.forEach((subscriber) => subscriber(snapshot));
  }

  getCanvasPoint(event) {
    const bounds = this.canvas.getBoundingClientRect();
    return {
      x: event.clientX - bounds.left,
      y: event.clientY - bounds.top,
    };
  }
}
