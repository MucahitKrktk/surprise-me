// Bütün sesler o an üretilir. Her aracın kendi uğultusu var: [motor Hz, motor sesi, hışırtı Hz, hışırtı sesi, ray tıkırtısı]
const ARAC = {
  otobus: [62, 0.05, 260, 0.05, 0],
  metrobus: [74, 0.045, 420, 0.06, 0],
  marmaray: [98, 0.02, 520, 0.09, 1.1],
  metro: [110, 0.022, 640, 0.09, 1.3],
  nostaljik: [55, 0.03, 300, 0.04, 2.2],
  tunel: [48, 0.04, 220, 0.07, 1.8],
  tramvay: [130, 0.018, 480, 0.05, 1.5],
  halic: [140, 0.016, 420, 0.045, 1.4],
  teleferik: [82, 0.008, 700, 0.05, 0],
  vapur: [41, 0.07, 340, 0.075, 0],
};

export class Ses {
  constructor() {
    this.acik = false;
    this.vur = 0;
  }

  ac(v) {
    this.acik = v;
    if (v && !this.c) {
      this.#kur();
    }
    if (!this.c) return;
    if (v) {
      this.c.resume();
    }
    this.ana.gain.setTargetAtTime(v ? 0.9 : 0, this.c.currentTime, 0.2);
  }

  #kur() {
    const c = (this.c = new (window.AudioContext || window.webkitAudioContext)());
    this.ana = c.createGain();
    this.ana.gain.value = 0;
    const k = c.createDynamicsCompressor();
    this.ana.connect(k);
    k.connect(c.destination);

    const n = c.sampleRate * 2;
    const b = (this.gb = c.createBuffer(1, n, c.sampleRate));
    const d = b.getChannelData(0);
    for (let i = 0; i < n; i++) {
      d[i] = Math.random() * 2 - 1;
    }
    this.m = c.createOscillator();
    this.m.type = 'sawtooth';
    this.mf = c.createBiquadFilter();
    this.mf.type = 'lowpass';
    this.mf.frequency.value = 220;
    this.mg = c.createGain();
    this.mg.gain.value = 0;
    this.m.connect(this.mf);
    this.mf.connect(this.mg);
    this.mg.connect(this.ana);
    this.m.start();

    this.h = c.createBufferSource();
    this.h.buffer = b;
    this.h.loop = true;
    this.hf = c.createBiquadFilter();
    this.hf.type = 'bandpass';
    this.hf.Q.value = 0.6;
    this.hg = c.createGain();
    this.hg.gain.value = 0;
    this.h.connect(this.hf);
    this.hf.connect(this.hg);
    this.hg.connect(this.ana);
    this.h.start();
  }

  // hiz: 0–1
  sur(id, hiz, dt) {
    if (!this.c || !this.acik) return;
    const a = ARAC[id];
    const t = this.c.currentTime;
    if (!a) {
      this.mg.gain.setTargetAtTime(0, t, 0.3);
      this.hg.gain.setTargetAtTime(0.012, t, 0.4);
      this.hf.frequency.setTargetAtTime(500, t, 0.4);
      return;
    }

    this.m.frequency.setTargetAtTime(a[0] * (0.8 + hiz * 0.7), t, 0.25);
    this.mg.gain.setTargetAtTime(a[1] * (0.35 + hiz), t, 0.25);
    this.hf.frequency.setTargetAtTime(a[2] * (0.7 + hiz * 0.8), t, 0.3);
    this.hg.gain.setTargetAtTime(a[3] * (0.15 + hiz), t, 0.3);

    if (a[4] && hiz > 0.12) {
      this.vur += dt * hiz * a[4] * 2.2;
      if (this.vur > 1) {
        this.vur = 0;
        for (const g of [0, 0.11]) {
          this.#gur(0.05, 'lowpass', 420, 160, 0.11, 1, g);
        }
      }
    }
  }

  #gur(sure, tip, f0, f1, g, q = 0.8, gec = 0) {
    const c = this.c;
    const t = c.currentTime + gec;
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

  #cin(f, sure, g, { git = f, gec = 0, tip = 'sine', tut = 0 } = {}) {
    const c = this.c;
    const t = c.currentTime + gec;
    const o = c.createOscillator();
    const k = c.createGain();
    o.type = tip;
    o.frequency.setValueAtTime(f, t);
    if (git !== f) {
      o.frequency.exponentialRampToValueAtTime(git, t + sure * 0.8);
    }
    k.gain.setValueAtTime(0.0001, t);
    k.gain.exponentialRampToValueAtTime(g, t + 0.008);
    if (tut) {
      k.gain.setValueAtTime(g, t + tut);
    }
    k.gain.exponentialRampToValueAtTime(0.0004, t + sure);
    o.connect(k);
    k.connect(this.ana);
    o.start(t);
    o.stop(t + sure);
  }

  #miyav(g = 0.2, gec = 0) {
    const c = this.c;
    const t = c.currentTime + gec;
    const o = c.createOscillator();
    const f = c.createBiquadFilter();
    const k = c.createGain();
    const p = 0.94 + Math.random() * 0.14;
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(520 * p, t);
    o.frequency.linearRampToValueAtTime(760 * p, t + 0.16);
    o.frequency.linearRampToValueAtTime(430 * p, t + 0.55);
    f.type = 'bandpass';
    f.Q.value = 3.5;
    f.frequency.setValueAtTime(900, t);
    f.frequency.linearRampToValueAtTime(2100, t + 0.18);
    f.frequency.linearRampToValueAtTime(800, t + 0.55);
    k.gain.setValueAtTime(0.0001, t);
    k.gain.linearRampToValueAtTime(g, t + 0.07);
    k.gain.setValueAtTime(g, t + 0.28);
    k.gain.linearRampToValueAtTime(0.0001, t + 0.58);
    o.connect(f);
    f.connect(k);
    k.connect(this.ana);
    o.start(t);
    o.stop(t + 0.6);
  }

  cal(ne) {
    if (!this.c || !this.acik) return;

    if (ne === 'dit') {
      this.#cin(1480, 0.13, 0.12, { tip: 'square', tut: 0.09 });
      this.#cin(1980, 0.16, 0.1, { tip: 'square', gec: 0.14, tut: 0.1 });
    } else if (ne === 'miyav') {
      this.#miyav();
    } else if (ne === 'yanki') {
      [0, 0.42, 0.84, 1.26].forEach((g, i) => this.#miyav(0.2 * 0.5 ** i, g));
    } else if (ne === 'kapi') {
      this.#cin(784, 0.5, 0.08);
      this.#cin(659, 0.6, 0.08, { gec: 0.2 });
      this.#gur(0.5, 'highpass', 3000, 900, 0.05, 0.6, 0.3);
    } else if (ne === 'dur') {
      this.#cin(1046, 0.7, 0.14);
      this.#cin(2093, 0.4, 0.04);
    } else if (ne === 'can') {
      [0, 0.22, 0.44].forEach((g) => {
        this.#cin(1865, 0.9, 0.11, { gec: g });
        this.#cin(2960, 0.5, 0.05, { gec: g });
        this.#cin(4400, 0.2, 0.03, { gec: g });
      });
    } else if (ne === 'duduk') {
      for (const f of [147, 185, 220]) {
        this.#cin(f, 2.1, 0.09, { tip: 'sawtooth', tut: 1.5 });
      }
      this.#gur(2, 'lowpass', 500, 300, 0.06);
    } else if (ne === 'marti') {
      [0, 0.28, 0.5, 0.95].forEach((g) =>
        this.#cin(1500 + Math.random() * 300, 0.24, 0.05, { git: 900, gec: g, tip: 'triangle' }),
      );
    } else if (ne === 'su') {
      this.#gur(0.5, 'bandpass', 1400, 400, 0.22);
      this.#cin(300, 0.2, 0.1, { git: 700 });
    } else if (ne === 'zipla') {
      this.#cin(300, 0.16, 0.05, { git: 620, tip: 'triangle' });
    } else if (ne === 'boya') {
      [0, 1, 2, 3, 4].forEach((i) =>
        this.#cin(523 * 2 ** ([0, 2, 4, 7, 12][i] / 12), 0.4, 0.06, { gec: i * 0.09, tip: 'triangle' }),
      );
    } else if (ne === 'eski') {
      this.#gur(1.6, 'highpass', 3500, 2000, 0.06);
      this.#cin(392, 1.2, 0.06, { tip: 'triangle' });
      this.#cin(466, 1.2, 0.05, { tip: 'triangle' });
    }
  }
}
