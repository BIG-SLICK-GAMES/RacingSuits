function toWholeNumber(value, fallback = 0) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) {
    return fallback;
  }
  return Math.max(0, Math.floor(parsed));
}

function safePlayerName(value) {
  const text = String(value || "").trim();
  return text || "Player 1";
}

function createDefaultPlayerStats(playerName) {
  return {
    playerName: safePlayerName(playerName),
    races: 0,
    wins: 0,
    losses: 0,
    winStreak: 0,
    bestWinStreak: 0,
    totalChipsWon: 0,
    totalAnteRisked: 0,
    lastRaceAt: 0,
  };
}

function normalizePlayerStats(raw, fallbackName) {
  const defaults = createDefaultPlayerStats(fallbackName);
  return {
    playerName: safePlayerName(raw?.playerName || fallbackName),
    races: toWholeNumber(raw?.races, defaults.races),
    wins: toWholeNumber(raw?.wins, defaults.wins),
    losses: toWholeNumber(raw?.losses, defaults.losses),
    winStreak: toWholeNumber(raw?.winStreak, defaults.winStreak),
    bestWinStreak: toWholeNumber(raw?.bestWinStreak, defaults.bestWinStreak),
    totalChipsWon: toWholeNumber(raw?.totalChipsWon, defaults.totalChipsWon),
    totalAnteRisked: toWholeNumber(raw?.totalAnteRisked, defaults.totalAnteRisked),
    lastRaceAt: toWholeNumber(raw?.lastRaceAt, defaults.lastRaceAt),
  };
}

export class RaceStatsService {
  constructor({ storageKey } = {}) {
    this.storageKey = String(storageKey || "racing-suits-race-stats-v1");
  }

  readState() {
    try {
      const raw = localStorage.getItem(this.storageKey);
      const parsed = raw ? JSON.parse(raw) : {};
      const players = parsed?.players && typeof parsed.players === "object" ? parsed.players : {};
      return {
        players,
      };
    } catch {
      return {
        players: {},
      };
    }
  }

  writeState(state) {
    const safeState = {
      players: state?.players && typeof state.players === "object" ? state.players : {},
    };
    localStorage.setItem(this.storageKey, JSON.stringify(safeState));
    return safeState;
  }

  getPlayerStats(playerName) {
    const safeName = safePlayerName(playerName);
    const state = this.readState();
    const existing = state.players[safeName];
    return normalizePlayerStats(existing, safeName);
  }

  recordRace({ playerName, ante = 0, playerWon = false, chipsWon = null }) {
    const safeName = safePlayerName(playerName);
    const safeAnte = toWholeNumber(ante, 0);
    const computedChipsWon = chipsWon == null ? (playerWon ? safeAnte : 0) : toWholeNumber(chipsWon, 0);

    const state = this.readState();
    const current = normalizePlayerStats(state.players[safeName], safeName);

    const next = {
      ...current,
      races: current.races + 1,
      totalAnteRisked: current.totalAnteRisked + safeAnte,
      totalChipsWon: current.totalChipsWon + computedChipsWon,
      lastRaceAt: Date.now(),
    };

    if (playerWon) {
      next.wins += 1;
      next.winStreak += 1;
      if (next.winStreak > next.bestWinStreak) {
        next.bestWinStreak = next.winStreak;
      }
    } else {
      next.losses += 1;
      next.winStreak = 0;
    }

    state.players[safeName] = next;
    this.writeState(state);
    return next;
  }

  getLeaderboard(limit = 5) {
    const safeLimit = Math.max(1, Math.min(50, toWholeNumber(limit, 5)));
    const state = this.readState();
    const rows = Object.values(state.players)
      .map((entry) => normalizePlayerStats(entry, entry?.playerName))
      .sort((a, b) => {
        if (b.totalChipsWon !== a.totalChipsWon) {
          return b.totalChipsWon - a.totalChipsWon;
        }
        if (b.bestWinStreak !== a.bestWinStreak) {
          return b.bestWinStreak - a.bestWinStreak;
        }
        if (b.wins !== a.wins) {
          return b.wins - a.wins;
        }
        return String(a.playerName).localeCompare(String(b.playerName));
      });

    return rows.slice(0, safeLimit);
  }
}
