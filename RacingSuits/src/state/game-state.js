export function createGameState() {
  return {
    activeSceneId: "",
    playerName: "",
    currentScore: 0,
    elapsedMs: 0,
    pointer: {
      isDown: false,
      x: 0,
      y: 0,
    },
    ui: {
      leaderboardVisible: false,
    },
    leaderboardRows: [],
  };
}
