export class SceneRegistry {
  constructor(sceneDefinitions) {
    this.sceneDefinitions = Array.isArray(sceneDefinitions) ? sceneDefinitions : [];
    this.sceneMap = new Map(this.sceneDefinitions.map((scene) => [scene.id, scene]));
  }

  getSceneById(sceneId) {
    return this.sceneMap.get(sceneId) || null;
  }

  getDefaultScene() {
    return this.sceneDefinitions.find((scene) => scene.isDefault) || this.sceneDefinitions[0] || null;
  }

  hasScene(sceneId) {
    return this.sceneMap.has(sceneId);
  }
}
