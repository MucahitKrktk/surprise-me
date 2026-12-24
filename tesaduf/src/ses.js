// Apartmanın sesleri. Hepsi anında üretilir; yakına gelince duyulur.
const N = (m) => 440 * 2 ** ((m - 69) / 12);

// Nermin Hanım'ın valsi (bu apartman için yazıldı): [sol el kökü, minör?, ezgi]
const VALS = [
  [45, [76, 0, 72]],
  [45, [71, 72, 74]],
  [50, [77, 0, 74]],
  [50, [72, 74, 76]],
  [43, [74, 0, 71]],
  [43, [69, 71, 72]],
  [48, [76, 0, 0]],
  [48, [67, 72, 76]],
  [41, [81, 0, 77]],
  [41, [76, 77, 79]],
  [48, [79, 0, 76]],
  [48, [74, 76, 77]],
  [40, [76, 0, 71]],
  [40, [68, 71, 74]],
  [45, [72, 0, 69]],
  [45, [69, 0, 0]],
];

export class Ses {
  constructor() {
    this.acik = false;
    this.olcu = 0;
    this.son = 0;
  }

  ac() {
    this.c ??= new AudioContext();
    this.c.resume();
    this.acik = true;
    if (this.cik) return;
    this.cik = this.c.createDynamicsCompressor();
    this.cik.connect(this.c.destination);
    const n = this.c.createBuffer(1, this.c.sampleRate * 2, this.c.sampleRate);
    const d = n.getChannelData(0);
    for (let i = 0; i < d.length; i++) {
      d[i] = Math.random() * 2 - 1;
    }
    this.g = n;
    const s = this.c.createBufferSource();
    const f = this.c.createBiquadFilter();
    this.ruzgar = this.c.createGain();

    s.buffer = n;
    s.loop = true;
    f.type = 'lowpass';
    f.frequency.value = 260;
    this.ruzgar.gain.value = 0.05;

    s.connect(f).connect(this.ruzgar).connect(this.cik);
    s.start();
  }

  kapat() {
    this.acik = false;
    this.c?.suspend();
  }

  ton(f, t, sure, guc, { tip = 'sine', bit = f, atak = 0.005 } = {}) {
    const o = this.c.createOscillator();
    const g = this.c.createGain();
    o.type = tip;
    o.frequency.setValueAtTime(f, t);
    if (bit !== f) {
      o.frequency.exponentialRampToValueAtTime(bit, t + sure);
    }
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, guc), t + atak);
    g.gain.exponentialRampToValueAtTime(0.0001, t + sure);
    o.connect(g).connect(this.cik);
    o.start(t);
    o.stop(t + sure + 0.02);
  }

  vur(guc, frek, sure = 0.05, gec = 0) {
    const s = this.c.createBufferSource();
    const f = this.c.createBiquadFilter();
    const g = this.c.createGain();
    const t = this.c.currentTime + gec;

    s.buffer = this.g;
    f.type = 'bandpass';
    f.frequency.value = frek;
    f.Q.value = 1.2;

    g.gain.setValueAtTime(guc, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + sure);
    s.connect(f).connect(g).connect(this.cik);
    s.start(t, Math.random());
    s.stop(t + sure + 0.02);
  }

  // Kuş sesli kapı zili
  zil() {
    if (!this.acik) return;
    const t = this.c.currentTime;
    for (let i = 0; i < 9; i++) {
      this.ton(2100 + (i % 3) * 420, t + i * 0.095, 0.085, 0.09, { bit: 3300 - (i % 2) * 700 });
    }
  }

  salter() {
    if (!this.acik) return;
    this.vur(0.7, 900, 0.09);
    this.vur(0.5, 180, 0.25, 0.02);
  }

  miyav() {
    if (!this.acik) return;
    const t = this.c.currentTime;
    this.ton(520, t, 0.16, 0.05, { tip: 'triangle', bit: 880, atak: 0.05 });
    this.ton(880, t + 0.15, 0.38, 0.06, { tip: 'triangle', bit: 430, atak: 0.03 });
  }

  piyanoNota(m, t, g) {
    for (const [k, a, s] of [
      [1, 1, 1.9],
      [2, 0.36, 1.1],
      [3, 0.16, 0.7],
      [4.02, 0.07, 0.4],
    ]) {
      this.ton(N(m) * k, t, s, g * a);
    }
  }

  // Her karede çağrılır. o: { piyano, daktilo, supurge } sesin ne kadar yakın olduğu
  isle(o) {
    if (!this.acik) return;
    const t = this.c.currentTime;

    if (o.piyano > 0.01) {
      if (this.son < t) {
        this.son = t + 0.05;
      }

      while (this.son < t + 0.4) {
        const [k, e] = VALS[this.olcu++ % VALS.length];
        const v = 0.4;
        const g = 0.13 * o.piyano;

        const minor = [45, 50, 40].includes(k) ? 3 : 4;
        this.piyanoNota(k, this.son, g);
        for (const b of [1, 2]) {
          for (const q of [minor, 7]) {
            this.piyanoNota(k + 12 + q, this.son + b * v, g * 0.42);
          }
        }
        e.forEach((m, i) => m && this.piyanoNota(m, this.son + i * v + Math.random() * 0.015, g * 0.95));
        this.son += v * 3;
      }
    }

    if (o.daktilo > 0.05 && Math.random() < 0.14) {
      this.vur(0.25 * o.daktilo, 1900 + Math.random() * 900, 0.03);
    }
    if (o.supurge > 0.05 && t - (this.sup ?? 0) > 1.3) {
      this.sup = t;
      this.vur(0.1 * o.supurge, 3200, 0.42);
    }
  }
}
