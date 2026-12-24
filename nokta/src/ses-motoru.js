// Kayıt yok: bütün sesler o anda üretilir. Her dünyanın bir zemini, bir de rastgele çalan notaları var.
const DUNYA = [
  {
    zemin: [
      [36, 'sine', 0.5],
      [54.3, 'sine', 0.22],
      [72.4, 'triangle', 0.05],
    ],
    gurultu: [110, 0.16],
    nota: [55, 65.4, 82.4],
    ara: [4, 8],
    tip: 'sine',
    uz: 5,
    g: 0.12,
  },
  {
    zemin: [
      [49, 'sine', 0.3],
      [73.5, 'sine', 0.14],
    ],
    gurultu: [340, 0.3],
    nota: [523, 659, 784, 988],
    ara: [2.5, 6],
    tip: 'sine',
    uz: 4.5,
    g: 0.05,
  },
  {
    zemin: [
      [146.8, 'sine', 0.07],
      [220, 'sine', 0.05],
    ],
    gurultu: [1800, 0.012],
    nota: [293.7, 311.1, 370, 392, 440, 466.2, 523.3, 587.3],
    ara: [0.35, 1.3],
    tip: 'triangle',
    uz: 1.9,
    g: 0.11,
  },
  {
    zemin: [
      [98, 'triangle', 0.09],
      [147, 'sine', 0.07],
    ],
    gurultu: [4200, 0.02],
    nota: [392, 440, 493.9, 587.3, 659.3, 784],
    ara: [0.4, 1.6],
    tip: 'sine',
    uz: 1.4,
    g: 0.1,
  },
  {
    zemin: [
      [65.4, 'square', 0.022],
      [98, 'square', 0.014],
    ],
    gurultu: [600, 0.05],
    nota: [261.6, 311.1, 392, 466.2, 523.3],
    ara: [0.24, 0.96],
    tip: 'square',
    uz: 0.22,
    g: 0.035,
  },
  { zemin: [], gurultu: [900, 0.015], nota: [], ara: [9, 9], tip: 'sine', uz: 1, g: 0, plaka: true },
  {
    zemin: [
      [110, 'sine', 0.08],
      [110.7, 'sine', 0.08],
    ],
    gurultu: [6000, 0.006],
    nota: [1760, 2349, 3136, 3520],
    ara: [0.08, 0.9],
    tip: 'sine',
    uz: 0.12,
    g: 0.035,
  },
];

export class SesMotoru {
  constructor() {
    this.acik = false;
    this.dunya = -1;
    this.hz = 200;
  }

  kur() {
    const A = window.AudioContext ?? window.webkitAudioContext;
    if (!A) return false;
    const c = (this.c = new A());
    this.ana = c.createGain();
    this.ana.gain.value = 0;
    const sik = c.createDynamicsCompressor();
    this.ana.connect(sik).connect(c.destination);
    // Yankı: sönen gürültüden yapılmış oda
    const L = c.sampleRate * 3.2;
    const oda = c.createBuffer(2, L, c.sampleRate);
    for (let k = 0; k < 2; k++) {
      const d = oda.getChannelData(k);
      for (let i = 0; i < L; i++) {
        d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / L, 2.6);
      }
    }
    this.yanki = c.createConvolver();
    this.yanki.buffer = oda;
    const yg = c.createGain();
    yg.gain.value = 0.5;
    this.yanki.connect(yg).connect(this.ana);
    const gur = c.createBuffer(1, c.sampleRate * 4, c.sampleRate);
    const g = gur.getChannelData(0);
    for (let i = 0; i < g.length; i++) {
      g[i] = Math.random() * 2 - 1;
    }

    this.kanallar = DUNYA.map((d) => {
      const k = c.createGain();
      k.gain.value = 0;
      k.connect(this.ana);
      for (const [f, tip, v] of d.zemin) {
        const o = c.createOscillator();
        const og = c.createGain();
        o.type = tip;
        o.frequency.value = f;
        og.gain.value = v;
        o.connect(og).connect(k);
        o.start();
      }
      const s = c.createBufferSource();
      s.buffer = gur;
      s.loop = true;
      const fl = c.createBiquadFilter();
      fl.type = 'lowpass';
      fl.frequency.value = d.gurultu[0];
      const gg = c.createGain();
      gg.gain.value = d.gurultu[1];
      s.connect(fl).connect(gg).connect(k);
      s.start();

      if (d.plaka) {
        this.po = [1, 2.01, 3.03].map((kat, i) => {
          const o = c.createOscillator();
          const og = c.createGain();
          og.gain.value = [0.13, 0.035, 0.015][i];
          o.connect(og).connect(k);
          o.start();
          return [o, kat];
        });
      }

      return k;
    });

    this.sonra = 0;
    return true;
  }

  ayarla(acik) {
    if (acik && !this.c && !this.kur()) return false;
    this.acik = acik;
    if (this.c) {
      if (acik) {
        this.c.resume();
      }
      this.ana.gain.setTargetAtTime(acik ? 0.75 : 0, this.c.currentTime, 0.25);
    }
    return acik;
  }

  dunyaya(i) {
    this.dunya = i;
    this.kanallar?.forEach((k, j) => k.gain.setTargetAtTime(j === i ? 1 : 0, this.c.currentTime, 0.9));
  }

  cal(f, tip, uz, g) {
    if (!this.acik || !this.c) return;
    const { c } = this;
    const o = c.createOscillator();
    const e = c.createGain();
    o.type = tip;
    o.frequency.value = f;
    const t = c.currentTime;
    e.gain.setValueAtTime(0, t);
    e.gain.linearRampToValueAtTime(g, t + 0.012);
    e.gain.exponentialRampToValueAtTime(0.0001, t + uz);
    o.connect(e);
    e.connect(this.ana);
    e.connect(this.yanki);
    o.start(t);
    o.stop(t + uz + 0.05);
  }

  dusus() {
    if (!this.acik || !this.c) return;
    const { c } = this;
    const o = c.createOscillator();
    const e = c.createGain();
    const t = c.currentTime;
    o.frequency.setValueAtTime(420, t);
    o.frequency.exponentialRampToValueAtTime(46, t + 1.3);
    e.gain.setValueAtTime(0, t);
    e.gain.linearRampToValueAtTime(0.16, t + 0.15);
    e.gain.exponentialRampToValueAtTime(0.0001, t + 1.5);
    o.connect(e).connect(this.yanki);
    o.start(t);
    o.stop(t + 1.6);
  }

  guncelle(t, hz) {
    if (!this.acik || !this.c) return;
    if (this.po) {
      for (const [o, k] of this.po) {
        o.frequency.setTargetAtTime(hz * k, this.c.currentTime, 0.05);
      }
    }
    const d = DUNYA[this.dunya];
    if (!d?.nota.length || t < this.sonra) return;
    this.sonra = t + d.ara[0] + Math.random() * (d.ara[1] - d.ara[0]);
    this.cal(
      d.nota[Math.floor(Math.random() * d.nota.length)],
      d.tip,
      d.uz,
      d.g * (0.5 + Math.random() * 0.5),
    );
  }
}
