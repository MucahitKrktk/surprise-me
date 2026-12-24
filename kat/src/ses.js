// Kâğıt sesleri: hepsi gürültüden o an üretilir. Altta her katta bir oktav inen, hiç bitmeyen bir uğultu var
export class Ses {
  constructor() {
    this.acik = false;
  }

  async degis() {
    if (!this.c) {
      this.kur();
    }
    this.acik = !this.acik;
    if (this.acik) {
      await this.c.resume();
    }
    this.ana.gain.setTargetAtTime(this.acik ? 0.8 : 0, this.c.currentTime, 0.15);
    return this.acik;
  }

  kur() {
    const c = (this.c = new AudioContext());
    this.ana = c.createGain();
    this.ana.gain.value = 0;
    const sik = c.createDynamicsCompressor();
    this.ana.connect(sik).connect(c.destination);
    const b = (this.gurultu = c.createBuffer(1, c.sampleRate * 3, c.sampleRate));
    const d = b.getChannelData(0);
    let k = 0;
    for (let i = 0; i < d.length; i++) {
      // Çıtırtılı gürültü: rastgele patlamalar
      if (Math.random() < 0.0016) {
        k = 0.3 + Math.random() * 0.7;
      }
      k *= 0.9965;
      d[i] = (Math.random() * 2 - 1) * (0.1 + k);
    }
    // Kaydırırken duyulan sürtünme
    const s = c.createBufferSource();
    s.buffer = b;
    s.loop = true;
    this.surtF = c.createBiquadFilter();
    this.surtF.type = 'bandpass';
    this.surtF.Q.value = 0.7;
    this.surtG = c.createGain();
    this.surtG.gain.value = 0;
    s.connect(this.surtF).connect(this.surtG).connect(this.ana);
    s.start();
    this.ton = Array.from({ length: 7 }, () => {
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = 'triangle';
      g.gain.value = 0;
      o.connect(g).connect(this.ana);
      o.start();
      return { o, g };
    });
  }

  // kat: kaçıncı kattayız, hiz: kaydırma hızı, tur: geçişin adı
  kare(kat, hiz, tur) {
    if (!this.acik) {
      return;
    }
    const t = this.c.currentTime;
    this.ton.forEach(({ o, g }, i) => {
      // Shepard tonu: her kat bir oktav iner ama ses hiç dibe varmaz
      const x = (((i - kat * 0.5) % 7) + 7) % 7;
      o.frequency.setTargetAtTime(27.5 * 2 ** x, t, 0.04);
      g.gain.setTargetAtTime(0.05 * Math.exp(-((x - 2.4) ** 2) / 2.2), t, 0.06);
    });
    const f = { yirt: 2600, yak: 700, kes: 4200, burustur: 1700 }[tur] ?? 1500;
    this.surtF.frequency.setTargetAtTime(f, t, 0.1);
    this.surtG.gain.setTargetAtTime(Math.min(tur ? 0.9 : 0.25, hiz * (tur ? 0.5 : 0.1)), t, 0.05);
  }

  puf(f0, f1, sure, guc, q = 0.8) {
    if (!this.acik) {
      return;
    }
    const { c } = this;
    const t = c.currentTime;
    const s = c.createBufferSource();
    s.buffer = this.gurultu;
    const f = c.createBiquadFilter();
    f.type = 'bandpass';
    f.Q.value = q;
    f.frequency.setValueAtTime(f0, t);
    f.frequency.exponentialRampToValueAtTime(f1, t + sure);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(guc, t + sure * 0.12);
    g.gain.exponentialRampToValueAtTime(0.0001, t + sure);
    s.connect(f).connect(g).connect(this.ana);
    s.start(t, Math.random() * 2, sure);
  }

  cal(ad) {
    const L = {
      kat: [2400, 260, 0.34, 1.1],
      hisir: [1500, 3200, 0.5, 0.8],
      igne: [5200, 1800, 0.07, 1.4, 3],
      ucak: [700, 2600, 0.9, 0.5],
      ac: [500, 2800, 0.6, 1],
      kapa: [2600, 180, 0.45, 1.3],
      kalem: [3600, 3000, 0.09, 0.25, 2],
      alev: [260, 1300, 1.3, 1],
    }[ad];
    if (L) {
      this.puf(...L);
    }
  }
}
