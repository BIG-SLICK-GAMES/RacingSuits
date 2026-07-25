export class LayoutEngine {
  constructor({ canvas, designDoc }) {
    this.canvas = canvas;
    this.designDoc = designDoc;
    this.viewport = { width: 0, height: 0, dpr: 1 };
  }

  resizeCanvasToViewport() {
    const bounds = this.canvas.getBoundingClientRect();
    const dpr = Math.max(1, window.devicePixelRatio || 1);
    const pixelWidth = Math.floor(bounds.width * dpr);
    const pixelHeight = Math.floor(bounds.height * dpr);

    if (this.canvas.width !== pixelWidth || this.canvas.height !== pixelHeight) {
      this.canvas.width = pixelWidth;
      this.canvas.height = pixelHeight;
    }

    this.viewport = {
      width: bounds.width,
      height: bounds.height,
      dpr,
    };
  }

  getWorldSize() {
    const worldConfig = this.designDoc?.world || {};
    return {
      width: worldConfig.width > 0 ? worldConfig.width : this.viewport.width,
      height: worldConfig.height > 0 ? worldConfig.height : this.viewport.height,
    };
  }
}
