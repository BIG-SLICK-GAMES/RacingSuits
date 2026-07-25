export class AssetRegistry {
  constructor() {
    this.imageMap = new Map();
  }

  registerImage(assetId, image) {
    if (!assetId || !(image instanceof HTMLImageElement)) {
      return;
    }
    this.imageMap.set(assetId, image);
  }

  async loadImage(assetId, src) {
    if (!assetId || !src) {
      return null;
    }

    const image = new Image();
    image.decoding = "async";

    await new Promise((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = reject;
      image.src = src;
    });

    this.registerImage(assetId, image);
    return image;
  }

  getImage(assetId) {
    return this.imageMap.get(assetId) || null;
  }
}
