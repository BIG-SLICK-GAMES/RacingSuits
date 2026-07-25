export class LeaderboardService {
  constructor(config) {
    this.provider = config?.provider || "local-storage";
    this.apiBaseUrl = config?.apiBaseUrl || "";
    this.apiKey = config?.apiKey || "";
    this.maxEntries = Number.isFinite(config?.maxEntries) ? config.maxEntries : 20;
    this.storageKey = "racing-suits-mobile-leaderboard";
  }

  async submitScore({ playerName, score }) {
    const cleanName = String(playerName || "").trim();
    const cleanScore = Number(score);
    if (!cleanName || !Number.isFinite(cleanScore)) {
      throw new Error("Leaderboard submission requires a player name and numeric score.");
    }

    if (this.provider === "remote" && this.apiBaseUrl) {
      await this.submitRemoteScore({ playerName: cleanName, score: cleanScore });
      return;
    }

    this.submitLocalScore({ playerName: cleanName, score: cleanScore });
  }

  async getTopScores(limit = 10) {
    if (this.provider === "remote" && this.apiBaseUrl) {
      return this.getRemoteTopScores(limit);
    }

    const entries = this.readLocalEntries();
    return entries.slice(0, limit);
  }

  submitLocalScore(entry) {
    const current = this.readLocalEntries();
    const merged = [...current, { ...entry, submittedAt: Date.now() }]
      .sort((a, b) => b.score - a.score)
      .slice(0, this.maxEntries);
    this.writeLocalEntries(merged);
  }

  readLocalEntries() {
    try {
      const raw = localStorage.getItem(this.storageKey);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  writeLocalEntries(entries) {
    localStorage.setItem(this.storageKey, JSON.stringify(entries));
  }

  async submitRemoteScore(payload) {
    const headers = {
      "Content-Type": "application/json",
    };
    if (this.apiKey) {
      headers.Authorization = `Bearer ${this.apiKey}`;
    }

    const response = await fetch(`${this.apiBaseUrl}/submit`, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(`Remote leaderboard submit failed with status ${response.status}.`);
    }
  }

  async getRemoteTopScores(limit) {
    const headers = {};
    if (this.apiKey) {
      headers.Authorization = `Bearer ${this.apiKey}`;
    }

    const response = await fetch(`${this.apiBaseUrl}/top?limit=${encodeURIComponent(limit)}`, {
      headers,
    });

    if (!response.ok) {
      throw new Error(`Remote leaderboard fetch failed with status ${response.status}.`);
    }

    const data = await response.json();
    return Array.isArray(data?.entries) ? data.entries : [];
  }
}
