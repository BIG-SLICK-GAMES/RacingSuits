import { centralDesignDoc } from "./config/central-design-doc.js";
import { GameEngine } from "./engine/game-engine.js";
import { watchOrientationState } from "./engine/mobile-rules.js";
import { PlayerSettingsService } from "./services/player-settings-service.js";
import { RaceStatsService } from "./services/race-stats-service.js";
import { IntroSequence } from "./ui/intro-sequence.js";
import { showRaceResultScreen } from "./ui/race-result-screen.js";
import { showRaceTrackScreen } from "./ui/race-track-screen.js";
import { showSelectRacerScreen } from "./ui/select-racer-screen.js";

function requireElement(id) {
  const element = document.getElementById(id);
  if (!element) {
    throw new Error(`Missing required app root element: #${id}`);
  }
  return element;
}

async function createEngine({ canvas, hudRoot, bottomMenuRoot }) {
  const engine = new GameEngine({
    canvas,
    hudRoot,
    bottomMenuRoot,
    designDoc: centralDesignDoc,
  });
  await engine.init();
  return engine;
}

async function bootExperience() {
  const phoneTemplate = requireElement("phone-template");
  const introRoot = requireElement("intro-root");
  const selectRacerRoot = requireElement("select-racer-root");
  const gameApp = requireElement("game-app");

  const canvas = requireElement("game-canvas");
  const hudRoot = requireElement("hud-root");
  const bottomMenuRoot = requireElement("bottom-menu-root");

  const playerSettingsService = new PlayerSettingsService();
  const raceStatsService = new RaceStatsService();

  const persistedSettings = playerSettingsService.readSettings();
  let playerSettings = playerSettingsService.writeSettings({
    ...centralDesignDoc.playerPreferencesDefaults,
    ...persistedSettings,
  });

  function updatePlayerSettings(patch) {
    playerSettings = playerSettingsService.updateSettings(patch);
    window.racingSuitsSettings = playerSettings;
    return playerSettings;
  }

  function getLeaderboardRows() {
    const maxRows = Number(centralDesignDoc.screens?.raceTrack?.leaderboard?.maxRows);
    const safeMaxRows = Number.isFinite(maxRows) && maxRows > 0 ? Math.floor(maxRows) : 5;
    return raceStatsService.getLeaderboard(safeMaxRows);
  }

  let engine = null;
  let lastRaceSetup = null;
  const stopOrientationWatch = watchOrientationState({
    rootElement: phoneTemplate,
    desiredOrientation: centralDesignDoc.mobileRules?.orientation,
    onChange: ({ mismatch, orientationMode }) => {
      if (mismatch) {
        console.warn(`Orientation mismatch. Required: ${orientationMode}`);
      }
    },
  });
  window.addEventListener("beforeunload", stopOrientationWatch);

  const introSequence = new IntroSequence({
    container: introRoot,
    config: centralDesignDoc.introSequence,
  });

  function renderSelectRacerScreen() {
    showSelectRacerScreen({
      container: selectRacerRoot,
      config: centralDesignDoc.screens?.selectRacer,
    });
  }

  function renderRaceTrackScreen(raceSetup) {
    const playerName = String(
      raceSetup?.playerName || centralDesignDoc.screens?.selectRacer?.userProfile?.name || "Player 1",
    );
    const normalizedRaceSetup = {
      ...raceSetup,
      playerName,
    };
    lastRaceSetup = normalizedRaceSetup;

    const playerStats = raceStatsService.getPlayerStats(playerName);
    const leaderboardRows = getLeaderboardRows();

    showRaceTrackScreen({
      container: selectRacerRoot,
      config: centralDesignDoc.screens?.raceTrack,
      raceSetup: normalizedRaceSetup,
      fallbackCards: centralDesignDoc.screens?.selectRacer?.cards,
      settings: playerSettings,
      leaderboardRows,
      playerStats,
      audioConfig: centralDesignDoc.introSequence?.audioCues,
      onSettingsChange: (patch) => {
        updatePlayerSettings(patch);
      },
      onRaceComplete: (raceResult) => {
        const resultPlayerName = String(
          raceResult?.raceSetup?.playerName || normalizedRaceSetup.playerName || "Player 1",
        );
        const anteValue = Number(raceResult?.raceSetup?.ante);
        const ante = Number.isFinite(anteValue) && anteValue > 0 ? Math.floor(anteValue) : 0;
        const updatedPlayerStats = raceStatsService.recordRace({
          playerName: resultPlayerName,
          ante,
          playerWon: Boolean(raceResult?.playerWon),
          chipsWon: raceResult?.playerWon ? ante : 0,
        });

        showRaceResultScreen({
          container: selectRacerRoot,
          config: centralDesignDoc.screens?.raceResult,
          result: {
            ...raceResult,
            playerName: resultPlayerName,
            playerStats: updatedPlayerStats,
            leaderboardRows: getLeaderboardRows(),
          },
          onReplay: ({ raceSetup: previousRaceSetup }) => {
            const replaySameSetup = Boolean(centralDesignDoc.screens?.raceResult?.replaySameSetup);
            if (replaySameSetup && previousRaceSetup) {
              renderRaceTrackScreen(previousRaceSetup);
              return;
            }
            renderSelectRacerScreen({});
          },
        });
      },
    });
  }

  selectRacerRoot.addEventListener("race-ready", (event) => {
    renderRaceTrackScreen({
      ...event?.detail,
      playerName: event?.detail?.playerName || centralDesignDoc.screens?.selectRacer?.userProfile?.name || "Player 1",
    });
  });

  await introSequence.play();
  renderSelectRacerScreen();

  async function launchGameEngine() {
    selectRacerRoot.classList.remove("is-active");
    gameApp.classList.remove("is-hidden");
    if (!engine) {
      engine = await createEngine({ canvas, hudRoot, bottomMenuRoot });
      window.racingSuitsEngine = engine;
    }
    engine.start();
  }

  window.racingSuitsLaunchGame = launchGameEngine;
  window.racingSuitsDesignDoc = centralDesignDoc;
  window.racingSuitsSettings = playerSettings;
}

bootExperience().catch((error) => {
  console.error("Failed to boot Racing Suits experience:", error);
});
