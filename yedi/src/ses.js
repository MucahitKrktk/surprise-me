// Ses dosyası yok: rüzgâr, ayak sesi, yankı ve yapılara özgü sesler anlık üretilir
const kis = (x, a, b) => Math.min(b, Math.max(a, x));

// Yankı süresi (sn), rüzgâr gücü ve rengi, nota kökü
const YER = {
  petra: [1.6, 0.35, 420, 146.8],
  kolezyum: [1.1, 0.22, 650, 130.8],
  cin: [0.5, 0.75, 820, 164.8],
  machu: [0.9, 0.6, 700, 174.6],
  chichen: [0.6, 0.18, 900, 155.6],
  taj: [2.6, 0.12, 600, 138.6],
  rio: [0.4, 0.9, 760, 123.5],
  hepsi: [0.4, 0.2, 500, 130.8],
};

export const BASAMAK = 0.263;
export const C = 346;

// El çırpma yankısı: her basamağın kenarından dönen sesin gecikmesi (sn)
export const yankiSure = (uzak = 12, kulak = 1.6, n = 91) =>
  Array.from({ length: n }, (_, i) => {
    const y = (i + 0.5) * BASAMAK;
    return (2 * Math.hypot(uzak + y, y - kulak)) / C;
  });

export class Ses {
  ac() {
    if (this.c) {
      this.acik = true;
      this.c.resume();
      this.ana.gain.setTargetAtTime(0.8, this.c.currentTime, 0.3);
      return;
    }
    const c = (this.c = new (window.AudioContext ?? window.webkitAudioContext)());
    const n = c.sampleRate * 3;
    const b = (this.gur = c.createBuffer(1, n, c.sampleRate));
    const d = b.getChannelData(0);
    let k = 0;
    for (let i = 0; i < n; i++) {
      k = k * 0.985 + (Math.random() * 2 - 1) * 0.12;
      d[i] = k;
    }
    this.acik = true;

    this.ana = c.createGain();
    this.ana.gain.value = 0;
    this.ana.gain.setTargetAtTime(0.8, c.currentTime, 0.8);
    const sik = c.createDynamicsCompressor();
    this.ana.connect(sik).connect(c.destination);
    this.kuru = c.createGain();
    this.kuru.connect(this.ana);
    this.yk = c.createConvolver();
    this.yk.buffer = this.oda(2.4);
    this.yg = c.createGain();
    this.yg.gain.value = 0.3;
    this.kuru.connect(this.yk).connect(this.yg).connect(this.ana);

    const s = c.createBufferSource();
    s.buffer = b;
    s.loop = true;
    this.rf = c.createBiquadFilter();
    this.rf.type = 'bandpass';
    this.rf.Q.value = 0.6;
    this.rg = c.createGain();
    this.rg.gain.value = 0;
    s.connect(this.rf).connect(this.rg).connect(this.ana);
    s.start();

    this.tel = [1, 1.498, 2.004].map((o, i) => {
      const q = c.createOscillator();
      const g = c.createGain();
      q.type = i ? 'sine' : 'triangle';
      g.gain.value = 0;
      q.connect(g).connect(this.kuru);
      q.start();
      return { q, g, o };
    });
    this.adim = 0;
    this.kus = 2;
  }

  oda(sn) {
    const c = this.c;
    const n = Math.floor(c.sampleRate * sn);
    const b = c.createBuffer(2, n, c.sampleRate);
    for (let k = 0; k < 2; k++) {
      const d = b.getChannelData(k);
      for (let i = 0; i < n; i++) {
        d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.2);
      }
    }
    return b;
  }

  cevir() {
    if (!this.c || !this.acik) {
      this.ac();
      return true;
    }
    this.acik = false;
    this.ana.gain.setTargetAtTime(0, this.c.currentTime, 0.1);
    return false;
  }

  vur(f, sn, guc, tip = 'bandpass', q = 1.2, t = 0, hedef = this.kuru) {
    const c = this.c;
    if (!c || !this.acik) return;
    const s = c.createBufferSource();
    const fl = c.createBiquadFilter();
    const g = c.createGain();
    const a = c.currentTime + t;
    s.buffer = this.gur;
    fl.type = tip;
    fl.frequency.value = f;
    fl.Q.value = q;
    g.gain.setValueAtTime(0, a);
    g.gain.linearRampToValueAtTime(guc, a + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0008, a + sn);
    s.connect(fl).connect(g).connect(hedef);
    s.start(a, Math.random() * 2, sn + 0.05);
  }

  ton(f, sn, guc, t = 0, tip = 'sine', f2 = f) {
    const c = this.c;
    if (!c || !this.acik) return;
    const o = c.createOscillator();
    const g = c.createGain();
    const a = c.currentTime + t;
    o.type = tip;
    o.frequency.setValueAtTime(f, a);
    if (f2 !== f) {
      o.frequency.exponentialRampToValueAtTime(f2, a + sn);
    }
    g.gain.setValueAtTime(0, a);
    g.gain.linearRampToValueAtTime(guc, a + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0006, a + sn);
    o.connect(g).connect(this.kuru);
    o.start(a);
    o.stop(a + sn + 0.05);
  }

  tik() {
    this.vur(1800, 0.05, 0.5, 'bandpass', 3);
    this.vur(700, 0.12, 0.35, 'bandpass', 5, 0.05);
  }

  alkis() {
    if (!this.c) {
      this.ac();
    }
    this.vur(1500, 0.045, 3, 'bandpass', 0.7);
    yankiSure().forEach((g, i) =>
      this.vur(1900, 0.012, 1.15 * Math.pow(1 - i / 110, 1.4), 'bandpass', 0.8, 0.02 + g, this.ana),
    );
  }

  olay(ad, v) {
    if (!this.c || !this.acik) return;
    const k = YER[ad][3];

    if (ad === 'kolezyum') {
      for (let i = 0; i < 14; i++) {
        this.vur(160 + Math.random() * 180, 0.3, 1.6, 'lowpass', 1, i * 0.33 + Math.random() * 0.1);
      }
    } else if (ad === 'rio') {
      this.vur(300, 0.25, 2, 'lowpass', 2);
    } else if (ad === 'cin' && v) {
      for (let i = 0; i < 12; i++) {
        this.vur(500 - i * 25, 0.9, 1.1 * Math.pow(0.78, i), 'bandpass', 0.5, i * 0.68);
      }
    } else {
      [0, 7, 12, 19].forEach((n, i) => this.ton(k * 2 ** (n / 12), 2.8, 0.07, i * (v ? 0.22 : 0.12)));
    }
  }

  kare({ ad, u, L, hiz, gece }, dt) {
    if (!this.c || !this.acik) return;
    const c = this.c;
    const t = c.currentTime;
    const [yk, rz, rk, kok] = YER[ad];
    const iceri =
      kis(1 - Math.min(u, L - u) / 1.1, 0, 1) * (ad === 'hepsi' || (ad === 'petra' && u < 2) ? 0 : 1);
    this.rg.gain.setTargetAtTime(
      rz * (1 - iceri * 0.75) * (0.75 + 0.25 * Math.sin(t * 0.31) * Math.sin(t * 0.73)),
      t,
      0.5,
    );
    this.rf.frequency.setTargetAtTime(rk * (1 - iceri * 0.6) + 120 * Math.sin(t * 0.5), t, 0.6);
    this.yg.gain.setTargetAtTime(kis(yk * 0.22 + iceri * 0.45, 0, 0.9), t, 0.4);
    this.tel.forEach((q, i) => {
      q.q.frequency.setTargetAtTime((kok * q.o) / (i ? 1 : 2), t, 0.9);
      q.g.gain.setTargetAtTime(
        [0.05, 0.022, 0.012][i] * (0.6 + 0.4 * Math.sin(t * (0.13 + i * 0.07))),
        t,
        0.8,
      );
    });

    this.adim += Math.min(hiz, 0.5) * dt * 7;
    if (this.adim > 0.82) {
      this.adim = 0;
      if (iceri > 0.05 || (ad === 'petra' && u < 4)) {
        this.vur(190, 0.09, 0.9 + iceri * 0.5, 'lowpass', 1);
        this.vur(2600, 0.05, 0.1, 'bandpass', 0.8, 0.03);
      }
    }
    this.kus -= dt;

    if (this.kus < 0) {
      this.kus = 2.5 + Math.random() * 6;

      if (iceri < 0.3 && gece < 0.3 && ['machu', 'chichen', 'taj', 'kolezyum', 'cin'].includes(ad)) {
        const f = 2300 + Math.random() * 1500;

        for (let i = 0; i < 2 + Math.random() * 4; i++) {
          this.ton(
            f * (1 + Math.random() * 0.15),
            0.09,
            0.018,
            i * 0.13,
            'sine',
            f * (0.8 + Math.random() * 0.5),
          );
        }
      } else if (gece > 0.5 && iceri < 0.3 && ad !== 'hepsi') {
        for (let i = 0; i < 6; i++) {
          this.ton(4300, 0.04, 0.006, i * 0.07);
        }
      }
    }
  }
}
