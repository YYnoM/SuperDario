/**
 * Retro 8-bit Web Audio chiptune sound synthesizer for Super Dario.
 */
class RetroAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        this.ctx = new AC();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  tone(freq, endFreq, duration, type = "square", gain = 0.12, delay = 0) {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const amp = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    amp.gain.setValueAtTime(gain, now);
    amp.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(amp);
    amp.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  jump(isKnight = false) {
    if (isKnight) {
      this.tone(240, 680, 0.19, "triangle", 0.16);
      this.tone(360, 860, 0.14, "square", 0.07, 0.03);
    } else {
      this.tone(220, 560, 0.15, "square", 0.1);
    }
  }

  doubleJump(isKnight = false) {
    if (isKnight) {
      this.tone(360, 880, 0.17, "triangle", 0.15);
      this.tone(520, 1040, 0.12, "square", 0.08, 0.03);
    } else {
      this.tone(340, 760, 0.13, "square", 0.11);
      this.tone(520, 880, 0.1, "triangle", 0.07, 0.03);
    }
  }

  knightBoing() {
    this.tone(180, 420, 0.09, "triangle", 0.09);
  }

  coin() {
    this.tone(988, 988, 0.06, "square", 0.1);
    this.tone(1319, 1319, 0.2, "square", 0.1, 0.06);
  }

  bump() {
    this.tone(160, 85, 0.09, "triangle", 0.14);
  }

  brickBreak() {
    this.tone(240, 70, 0.12, "sawtooth", 0.12);
    this.tone(150, 55, 0.14, "square", 0.09, 0.03);
  }

  spawnBall() {
    [330, 440, 554, 659].forEach((f, i) => this.tone(f, f, 0.07, "triangle", 0.11, i * 0.05));
  }

  eatBall() {
    // Happy 😋 arpeggio
    [523, 659, 784, 1047, 1319].forEach((f, i) => this.tone(f, f, 0.09, "square", 0.11, i * 0.055));
  }

  collectRam() {
    // Crisp high-tech RAM stick power-up chime
    [587, 740, 880, 1175, 1480].forEach((f, i) => this.tone(f, f, 0.08, "triangle", 0.12, i * 0.045));
  }

  crabPinch() {
    // Sharp metallic pincer snap + hurt pitch drop
    this.tone(920, 320, 0.07, "square", 0.15);
    this.tone(480, 140, 0.22, "sawtooth", 0.14, 0.04);
  }

  collectGpu() {
    // Electric GPU boost chord arpeggio
    [523, 659, 880, 1047, 1568].forEach((f, i) => this.tone(f, f, 0.09, "sawtooth", 0.08, i * 0.045));
  }

  kissBlow() {
    // Cheeky 16-bit "muah~" blown-kiss chirp
    this.tone(640, 1180, 0.09, "sine", 0.13);
    this.tone(920, 1460, 0.08, "triangle", 0.1, 0.06);
  }

  kissHit() {
    // Seductive charm swoop + comic hurt drop
    this.tone(880, 440, 0.11, "sine", 0.16);
    this.tone(540, 150, 0.24, "triangle", 0.16, 0.05);
  }

  unlockJojo() {
    [440, 554, 659, 880, 1108].forEach((f, i) => this.tone(f, f, 0.12, "square", 0.13, i * 0.07));
  }

  unlockKnight() {
    [392, 523, 659, 784, 1047, 1568].forEach((f, i) => this.tone(f, f, 0.13, "sawtooth", 0.1, i * 0.065));
  }

  stomp() {
    this.tone(420, 140, 0.11, "square", 0.13);
    this.tone(560, 720, 0.07, "triangle", 0.08, 0.05);
  }

  headbuttHurt() {
    // Whale crunch + painful pitch drop "OOF!"
    this.tone(140, 45, 0.16, "sawtooth", 0.18);
    this.tone(520, 170, 0.25, "square", 0.14, 0.02);
  }

  deathCry() {
    for (const start of [0.1, 0.78, 1.46]) {
      this.tone(280, 535, 0.16, "triangle", 0.18, start);
      this.tone(535, 225, 0.44, "triangle", 0.21, start + 0.15);
    }
  }

  bannerSlam() {
    this.tone(110, 32, 0.34, "sawtooth", 0.24);
    this.tone(85, 28, 0.36, "triangle", 0.22);
  }

  victory() {
    [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) =>
      this.tone(f, f, i === 6 ? 0.4 : 0.11, "square", 0.12, i * 0.1)
    );
  }

  mageCast() {
    [392, 523, 659, 880].forEach((f, i) =>
      this.tone(f, f * 1.15, 0.08, i % 2 === 0 ? "triangle" : "square", 0.09, i * 0.04)
    );
  }

  banMailFire() {
    this.tone(980, 320, 0.09, "square", 0.12);
    this.tone(660, 240, 0.08, "sawtooth", 0.08, 0.02);
  }

  siphonTick() {
    this.tone(175, 115, 0.11, "sawtooth", 0.07);
    this.tone(350, 260, 0.09, "sine", 0.06, 0.02);
  }

  eliteCrack() {
    this.tone(680, 260, 0.08, "square", 0.14);
    this.tone(920, 1180, 0.09, "triangle", 0.11, 0.04);
  }

  trollBonk() {
    this.tone(260, 580, 0.09, "triangle", 0.14);
    this.tone(540, 190, 0.14, "square", 0.11, 0.06);
  }

  crumble() {
    this.tone(190, 85, 0.08, "sawtooth", 0.11);
    this.tone(130, 55, 0.11, "square", 0.09, 0.05);
  }

  spikePop() {
    this.tone(1120, 420, 0.07, "sawtooth", 0.13);
    this.tone(760, 280, 0.06, "square", 0.09, 0.02);
  }
}

window.RetroAudio = RetroAudio;
