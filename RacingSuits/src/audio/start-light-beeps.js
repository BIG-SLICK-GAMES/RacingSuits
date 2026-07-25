function numericOr(value, fallback) {
  return Number.isFinite(value) ? value : fallback;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export class StartLightBeeps {
  constructor(config = {}) {
    this.enabled = config?.enabled !== false;
    this.volume = clamp(numericOr(config?.volume, 0.2), 0.01, 1);
    this.shortBeepMs = Math.max(40, numericOr(config?.shortBeepMs, 110));
    this.shortFrequencyHz = Math.max(120, numericOr(config?.shortFrequencyHz, 760));
    this.longBeepMs = Math.max(120, numericOr(config?.longBeepMs, 440));
    this.longFrequencyHz = Math.max(120, numericOr(config?.longFrequencyHz, 1060));
    this.audioContext = null;
  }

  async playShort() {
    await this.playTone({
      frequencyHz: this.shortFrequencyHz,
      durationMs: this.shortBeepMs,
    });
  }

  async playLong() {
    await this.playTone({
      frequencyHz: this.longFrequencyHz,
      durationMs: this.longBeepMs,
    });
  }

  async playTone({ frequencyHz, durationMs }) {
    if (!this.enabled) {
      return;
    }

    const AudioContextRef = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextRef) {
      return;
    }

    if (!this.audioContext) {
      this.audioContext = new AudioContextRef();
    }

    if (this.audioContext.state === "suspended") {
      try {
        await this.audioContext.resume();
      } catch {
        return;
      }
    }

    if (this.audioContext.state !== "running") {
      return;
    }

    const context = this.audioContext;
    const now = context.currentTime;
    const attackSeconds = 0.01;
    const releaseSeconds = 0.035;
    const durationSeconds = durationMs / 1000;
    const stopTime = now + durationSeconds + releaseSeconds;

    const oscillator = context.createOscillator();
    oscillator.type = "square";
    oscillator.frequency.setValueAtTime(frequencyHz, now);

    const gain = context.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(this.volume, now + attackSeconds);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSeconds + releaseSeconds);

    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(now);
    oscillator.stop(stopTime);
  }
}
