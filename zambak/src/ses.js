// Sesler: hepsi o an üretilir. Her dünyanın altında kendi akoru uzar
const AKOR = [
  [110, 164.8, 220, 277.2],
  [130.8, 196, 246.9, 329.6],
  [98, 146.8, 196, 293.7],
  [55, 82.4, 110, 130.8],
  [146.8, 220, 277.2, 370],
  [61.7, 92.5, 123.5, 174.6],
  [92.5, 138.6, 185, 220],
  [164.8, 246.9, 311.1, 415.3],
  [82.4, 123.5, 207.7, 311.1],
  [110, 164.8, 220, 277.2],
];
const CAN = [1568, 1760, 1396.9, 1318.5, 1174.7, 1046.5, 987.8, 880, 784, 698.5, 659.3];

export class Ses {
  constructor() {
    this.acik = false;
    this.i = 0;
  }

  async degis() {
    if (!this.c) {
      this.kur();
    }
    this.acik = !this.acik;
    if (this.acik) {
      await this.c.resume();
    }
    this.ana.gain.setTargetAtTime(this.acik ? 0.8 : 0, this.c.currentTime, 0.2);
    return this.acik;
  }

  kur() {
    const c = (this.c = new AudioContext());
    this.ana = c.createGain();
    this.ana.gain.value = 0;
    this.ana.connect(c.createDynamicsCompressor()).connect(c.destination);
    // Yumuşak yankı
    const y = c.createConvolver();
    const b = c.createBuffer(2, c.sampleRate * 2.6, c.sampleRate);
    for (let k = 0; k < 2; k++) {
      const d = b.getChannelData(k);
      for (let i = 0; i < d.length; i++) {
        d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3;
      }
    }
    y.buffer = b;
    this.yanki = c.createGain();
    this.yanki.gain.value = 0.35;
    this.yanki.connect(y).connect(this.ana);
    this.gurultu = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    const g = this.gurultu.getChannelData(0);
    for (let i = 0; i < g.length; i++) {
      g[i] = Math.random() * 2 - 1;
    }
    this.ton = AKOR[this.i].map((f, i) => {
      const o = c.createOscillator();
      const v = c.createGain();
      o.type = i ? 'sine' : 'triangle';
      o.frequency.value = f;
      o.detune.value = (i - 1.5) * 4;
      v.gain.value = 0.032;
      o.connect(v);
      v.connect(this.ana);
      v.connect(this.yanki);
      o.start();
      return o;
    });
  }

  dunya(i) {
    this.i = i;
    this.ton?.forEach((o, k) => o.frequency.setTargetAtTime(AKOR[i][k], this.c.currentTime, 0.9));
  }

  vur(f0, f1, sure, guc, tip = 'sine') {
    const { c } = this;
    const t = c.currentTime;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = tip;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(f1, t + sure);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(guc, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + sure);
    o.connect(g);
    g.connect(this.ana);
    g.connect(this.yanki);
    o.start(t);
    o.stop(t + sure + 0.05);
  }

  puf(f0, f1, sure, guc) {
    const { c } = this;
    const t = c.currentTime;
    const s = c.createBufferSource();
    const f = c.createBiquadFilter();
    const g = c.createGain();
    s.buffer = this.gurultu;
    f.type = 'bandpass';
    f.Q.value = 1.1;
    f.frequency.setValueAtTime(f0, t);
    f.frequency.exponentialRampToValueAtTime(f1, t + sure);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(guc, t + sure * 0.2);
    g.gain.exponentialRampToValueAtTime(0.0001, t + sure);
    s.connect(f).connect(g).connect(this.ana);
    s.start(t, Math.random(), sure);
  }

  cal(ad, i = 0) {
    if (!this.acik || !ad) {
      return;
    }
    const L = {
      damla: () => this.vur(420, 1300, 0.16, 0.22),
      can: () =>
        [i, i + 2, i + 4].forEach((k, n) =>
          setTimeout(() => this.vur(CAN[k % 11], CAN[k % 11] * 0.998, 1.6, 0.12 / (n + 1)), n * 90),
        ),
      ilmek: () => this.puf(1800, 5200, 0.8, 0.3),
      kok: () => this.vur(120, 58, 0.32, 0.35, 'triangle'),
      toz: () => this.puf(5200, 2600, 0.3, 0.25),
      savur: () => this.puf(300, 2600, 0.7, 0.6),
      kanat: () => this.puf(180, 700, 0.5, 0.5),
      koku: () => this.vur(660, 990, 1.2, 0.09),
      harf: () =>
        [0, 1, 2, 3, 4].forEach((n) =>
          setTimeout(() => this.vur(700 + Math.random() * 900, 600, 0.07, 0.1, 'square'), n * 55),
        ),
      bant: () => this.puf(1200, 4200, 0.36, 0.5),
      sok: () => this.puf(5200, 900, 0.5, 0.6),
    };
    L[ad]?.();
  }
}
