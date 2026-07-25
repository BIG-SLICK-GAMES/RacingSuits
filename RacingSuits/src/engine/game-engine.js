import { AssetRegistry } from "./asset-registry.js";
import { LayoutEngine } from "./layout-engine.js";
import { applyCustomSafeAreaPadding, normalizeMinTouchTarget, validateMobileRules } from "./mobile-rules.js";
import { SceneRegistry } from "./scene-registry.js";
import { degreesToRadians, normalizeTransform, toRenderableScale } from "./transform-utils.js";
import { InputSystem } from "../input/input-system.js";
import { LeaderboardService } from "../services/leaderboard-service.js";
import { createGameState } from "../state/game-state.js";
import { createBottomMenu } from "../ui/bottom-menu-template.js";
import { createLeaderboardPanel } from "../ui/leaderboard-panel.js";
import { createPlayerInputPanel } from "../ui/player-input-panel.js";

export class GameEngine {
  constructor({ canvas, hudRoot, bottomMenuRoot, designDoc }) {
    this.canvas = canvas;
    this.context = canvas.getContext("2d");
    this.hudRoot = hudRoot;
    this.bottomMenuRoot = bottomMenuRoot;
    this.designDoc = designDoc;

    this.state = createGameState();
    this.layoutEngine = new LayoutEngine({ canvas: this.canvas, designDoc: this.designDoc });
    this.sceneRegistry = new SceneRegistry(this.designDoc.scenes);
    this.assetRegistry = new AssetRegistry();
    this.inputSystem = new InputSystem({ canvas: this.canvas });
    this.leaderboardService = new LeaderboardService(this.designDoc.leaderboard);

    this.lastFrameTime = 0;
    this.rafId = 0;

    this.handleResizeBound = () => this.handleResize();
  }

  async init() {
    this.validateConfiguration();
    this.initializeState();
    await this.preloadAssets();
    this.initializeUi();
    this.initializeInput();

    await this.refreshLeaderboard();
    this.handleResize();
    window.addEventListener("resize", this.handleResizeBound);
  }

  async preloadAssets() {
    const assetDefinitions = Array.isArray(this.designDoc.assets) ? this.designDoc.assets : [];
    const loadingTasks = assetDefinitions.map(async (asset) => {
      const assetId = String(asset?.id || "").trim();
      const source = String(asset?.src || "").trim();
      if (!assetId || !source) {
        return;
      }
      try {
        await this.assetRegistry.loadImage(assetId, source);
      } catch (error) {
        console.warn(`Asset failed to load: ${assetId} (${source})`, error);
      }
    });

    await Promise.all(loadingTasks);
  }

  validateConfiguration() {
    const validation = validateMobileRules(this.designDoc);
    validation.warnings.forEach((warning) => console.warn(`[Mobile Rule] ${warning}`));
    if (validation.errors.length) {
      const message = validation.errors.join(" ");
      throw new Error(`Invalid design document configuration: ${message}`);
    }
  }

  initializeState() {
    const defaultScene = this.sceneRegistry.getDefaultScene();
    this.state.activeSceneId = defaultScene?.id || "";
    this.state.currentScore = 0;
    this.state.elapsedMs = 0;
  }

  initializeUi() {
    const minTouchTargetPx = normalizeMinTouchTarget(this.designDoc.mobileRules?.minTouchTargetPx);
    applyCustomSafeAreaPadding(this.designDoc.mobileRules?.safeAreaPadding);
    document.documentElement.style.setProperty("--min-touch-target", `${minTouchTargetPx}px`);

    this.playerInputPanel = createPlayerInputPanel({
      container: this.hudRoot,
      config: this.designDoc.ui?.playerInputPanel,
      minTouchTargetPx,
      onSubmit: (playerName) => {
        this.state.playerName = playerName;
      },
    });

    this.leaderboardPanel = createLeaderboardPanel({
      container: this.hudRoot,
      config: this.designDoc.ui?.leaderboardPanel,
    });
    this.leaderboardPanel.setVisible(Boolean(this.designDoc.ui?.leaderboardPanel?.visibleByDefault));
    this.state.ui.leaderboardVisible = Boolean(this.designDoc.ui?.leaderboardPanel?.visibleByDefault);

    createBottomMenu({
      container: this.bottomMenuRoot,
      menuConfig: this.designDoc.ui?.bottomMenu,
      minTouchTargetPx,
      onAction: (action) => this.handleBottomMenuAction(action),
    });
  }

  initializeInput() {
    this.inputSystem.attach();
    this.inputSystem.onPointerChange((pointer) => {
      this.state.pointer = pointer;
    });
  }

  handleResize() {
    this.layoutEngine.resizeCanvasToViewport();
    const { dpr } = this.layoutEngine.viewport;
    this.context.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  start() {
    if (this.rafId) {
      return;
    }
    this.lastFrameTime = performance.now();
    this.rafId = requestAnimationFrame((time) => this.frameLoop(time));
  }

  stop() {
    if (!this.rafId) {
      return;
    }
    cancelAnimationFrame(this.rafId);
    this.rafId = 0;
  }

  destroy() {
    this.stop();
    this.inputSystem.detach();
    window.removeEventListener("resize", this.handleResizeBound);
  }

  frameLoop(timestamp) {
    const deltaMs = timestamp - this.lastFrameTime;
    this.lastFrameTime = timestamp;

    this.update(deltaMs);
    this.render();

    this.rafId = requestAnimationFrame((nextTimestamp) => this.frameLoop(nextTimestamp));
  }

  update(deltaMs) {
    this.state.elapsedMs += deltaMs;
    if (this.state.pointer.isDown) {
      this.state.currentScore += deltaMs * 0.01;
    }
  }

  render() {
    const world = this.layoutEngine.getWorldSize();
    this.clearCanvas(world);

    const scene = this.sceneRegistry.getSceneById(this.state.activeSceneId);
    if (!scene) {
      return;
    }

    const entities = Array.isArray(scene.entities) ? scene.entities : [];
    const sortedEntities = [...entities].sort((a, b) => (a.layer || 0) - (b.layer || 0));
    sortedEntities.forEach((entity) => this.drawEntity(entity));
    this.drawDebugOverlay();
  }

  clearCanvas(world) {
    this.context.clearRect(0, 0, world.width, world.height);
    this.context.fillStyle = this.designDoc.world?.backgroundColor || "#000000";
    this.context.fillRect(0, 0, world.width, world.height);
  }

  drawEntity(entity) {
    const transform = normalizeTransform(entity.transform);
    const width = entity.size?.width || 0;
    const height = entity.size?.height || 0;
    const anchorX = entity.anchor?.x || 0;
    const anchorY = entity.anchor?.y || 0;
    const image = entity.assetId ? this.assetRegistry.getImage(entity.assetId) : null;

    const x = transform.position.x;
    const y = transform.position.y;

    this.context.save();
    this.context.translate(x, y);
    this.context.rotate(degreesToRadians(transform.rotate.z));
    this.context.scale(toRenderableScale(transform.scale.x), toRenderableScale(transform.scale.y));
    this.context.globalAlpha = entity.opacity > 0 ? entity.opacity : 1;

    if (image && width > 0 && height > 0) {
      this.context.drawImage(image, -anchorX, -anchorY, width, height);
    } else if (width > 0 && height > 0) {
      this.context.strokeStyle = "#f59e0b";
      this.context.lineWidth = 2;
      this.context.strokeRect(-anchorX, -anchorY, width, height);
      this.context.fillStyle = "#cbd5e1";
      this.context.font = "12px Trebuchet MS";
      this.context.fillText(entity.id, -anchorX + 4, -anchorY + 14);
    } else {
      this.context.fillStyle = "#f59e0b";
      this.context.beginPath();
      this.context.arc(0, 0, 4, 0, Math.PI * 2);
      this.context.fill();
      this.context.fillStyle = "#cbd5e1";
      this.context.font = "12px Trebuchet MS";
      this.context.fillText(entity.id, 6, -6);
    }

    this.context.restore();
  }

  drawDebugOverlay() {
    const roundedScore = Math.floor(this.state.currentScore);
    this.context.fillStyle = "#e2e8f0";
    this.context.font = "14px Trebuchet MS";
    this.context.fillText(`Scene: ${this.state.activeSceneId || "none"}`, 12, 22);
    this.context.fillText(`Player: ${this.state.playerName || "unset"}`, 12, 40);
    this.context.fillText(`Score: ${roundedScore}`, 12, 58);
  }

  async handleBottomMenuAction(action) {
    if (!action) {
      return;
    }

    if (this.sceneRegistry.hasScene(action)) {
      this.state.activeSceneId = action;
      return;
    }

    if (action === "toggle_leaderboard") {
      this.state.ui.leaderboardVisible = !this.state.ui.leaderboardVisible;
      this.leaderboardPanel.setVisible(this.state.ui.leaderboardVisible);
      return;
    }

    if (action === "submit_score") {
      await this.submitCurrentScore();
    }
  }

  async submitCurrentScore() {
    if (!this.state.playerName) {
      console.warn("Set player name before submitting a score.");
      return;
    }

    await this.leaderboardService.submitScore({
      playerName: this.state.playerName,
      score: Math.floor(this.state.currentScore),
    });

    await this.refreshLeaderboard();
  }

  async refreshLeaderboard() {
    const maxRows = this.designDoc.ui?.leaderboardPanel?.maxVisibleRows;
    const queryLimit = maxRows > 0 ? maxRows : 10;
    const rows = await this.leaderboardService.getTopScores(queryLimit);
    this.state.leaderboardRows = rows;
    this.leaderboardPanel.setRows(rows, maxRows);
  }
}
