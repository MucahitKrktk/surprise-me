// Bütün sesler o an üretilir. Dünya hızlandıkça taban sesi de incelir.
const TABAN = [
  [98, 147, 196],
  [87, 131, 220],
  [110, 165, 277],
  [55, 58, 82],
  [147, 220, 330],
  [220, 330, 494],
  [131, 196, 330],
];

export class Ses {
  constructor() {
    this.acik = false;
  }

  ac(v) {
    this.acik = v;

    if (v && !this.c) {
      const c = (this.c = new (window.AudioContext || window.webkitAudioContext)());
      this.ana = c.createGain();
      this.ana.gain.value = 0;
      const k = c.createDynamicsCompressor();
      this.ana.connect(k);
      k.connect(c.destination);

      this.o = [0, 1, 2].map((i) => {
        const o = c.createOscillator();
        const g = c.createGain();
        const f = c.createBiquadFilter();
        o.type = i === 1 ? 'triangle' : 'sine';
        f.type = 'lowpass';
        f.frequency.value = 900;
        g.gain.value = 0.045 / (i + 1);
        o.connect(f);
        f.connect(g);
        g.connect(this.ana);
        o.start();
        return { o, g };
      });

      const n = c.sampleRate * 2;
      const b = (this.gb = c.createBuffer(1, n, c.sampleRate));
      const d = b.getChannelData(0);
      for (let i = 0; i < n; i++) {
        d[i] = Math.random() * 2 - 1;
      }
    }

    if (!this.c) return;

    if (v) {
      this.c.resume();
    }
    this.ana.gain.setTargetAtTime(v ? 1 : 0, this.c.currentTime, 0.25);
    this.dunya(this.d ?? 0);
  }

  dunya(d) {
    this.d = d;
    if (!this.c) return;
    const f = TABAN[Math.max(0, Math.min(6, d))];
    this.o.forEach(({ o }, i) => o.frequency.setTargetAtTime(f[i], this.c.currentTime, 0.7));
  }

  #gur(sure, tip, f0, f1, g, q = 0.8) {
    const c = this.c;
    const t = c.currentTime;
    const s = c.createBufferSource();
    const f = c.createBiquadFilter();
    const k = c.createGain();
    s.buffer = this.gb;
    s.loop = true;
    f.type = tip;
    f.Q.value = q;
    f.frequency.setValueAtTime(f0, t);
    f.frequency.exponentialRampToValueAtTime(f1, t + sure);
    k.gain.setValueAtTime(g, t);
    k.gain.exponentialRampToValueAtTime(0.0005, t + sure);
    s.connect(f);
    f.connect(k);
    k.connect(this.ana);
    s.start(t, Math.random());
    s.stop(t + sure);
  }

  #cin(f, sure, g, git = f, gec = 0) {
    const c = this.c;
    const t = c.currentTime + gec;
    const o = c.createOscillator();
    const k = c.createGain();
    o.frequency.setValueAtTime(f, t);
    o.frequency.exponentialRampToValueAtTime(git, t + sure * 0.4);
    k.gain.setValueAtTime(0.0001, t);
    k.gain.exponentialRampToValueAtTime(g, t + 0.006);
    k.gain.exponentialRampToValueAtTime(0.0004, t + sure);
    o.connect(k);
    k.connect(this.ana);
    o.start(t);
    o.stop(t + sure);
  }

  cal(ne) {
    if (!this.c || !this.acik) return;

    if (ne === 'damla') {
      this.#cin(420, 0.16, 0.16, 980);
    } else if (ne === 'kirp') {
      this.#gur(0.09, 'bandpass', 900, 400, 0.1);
    } else if (ne === 'tac') {
      this.#cin(180, 0.4, 0.3, 70);
      this.#gur(0.35, 'bandpass', 700, 2400, 0.14);
    } else if (ne === 'gok') {
      this.#gur(0.12, 'highpass', 2500, 900, 0.5);
      this.#gur(3.2, 'lowpass', 500, 50, 0.95, 0.3);
    } else if (ne === 'cam') {
      this.#gur(0.3, 'highpass', 5200, 3000, 0.28);
      for (let i = 0; i < 16; i++) {
        this.#cin(
          2100 + Math.random() * 5200,
          0.25 + Math.random() * 0.6,
          0.035,
          undefined,
          Math.random() ** 2 * 0.9,
        );
      }
    } else if (ne === 'isik') {
      this.#cin(880, 1.1, 0.09, 1760);
      this.#cin(1320, 1.3, 0.05, 2640, 0.05);
    } else if (ne === 'foton') {
      this.#cin(1900, 0.7, 0.08, 500);
    } else if (ne === 'don') {
      this.#cin(330, 0.5, 0.14, 660);
      this.#cin(495, 0.7, 0.1, 990, 0.06);
    } else if (ne === 'sey') {
      [0, 0.09, 0.18].forEach((g, i) => this.#cin([520, 520, 660][i], 0.09, 0.06, undefined, g));
    }
  }
}
