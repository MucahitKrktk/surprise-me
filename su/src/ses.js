// Sesler anında üretilir: su hışırtısı, kabarcık, tok vuruş
export class Ses {
  constructor() {
    this.acik = false;
  }

  ac() {
    this.acik = true;
    if (this.c) {
      this.c.resume();
      return;
    }
    const c = (this.c = new AudioContext());
    this.cik = c.createDynamicsCompressor();
    this.cik.connect(c.destination);
    const n = (this.n = c.createBuffer(1, c.sampleRate * 3, c.sampleRate));
    const d = n.getChannelData(0);
    let s = 0;
    for (let i = 0; i < d.length; i++) {
      s = s * 0.97 + (Math.random() * 2 - 1) * 0.12;
      d[i] = s;
    }

    const kanal = (tip, f, q) => {
      const a = c.createBufferSource();
      const b = c.createBiquadFilter();
      const g = c.createGain();
      a.buffer = n;
      a.loop = true;
      b.type = tip;
      b.frequency.value = f;
      b.Q.value = q;
      g.gain.value = 0;
      a.connect(b).connect(g).connect(this.cik);
      a.start(0, Math.random());
      return { b, g };
    };

    this.dalga = kanal('bandpass', 420, 0.7);
    this.musluk = kanal('highpass', 1300, 0.4);
  }

  kapat() {
    this.acik = false;
    this.c?.suspend();
  }

  kabarcik(f = 380 + Math.random() * 700, g = 0.06, gec = 0) {
    if (!this.acik) return;

    const t = this.c.currentTime + gec;
    const o = this.c.createOscillator();
    const k = this.c.createGain();

    o.frequency.setValueAtTime(f, t);
    o.frequency.exponentialRampToValueAtTime(f * 2.1, t + 0.09);

    k.gain.setValueAtTime(0.0001, t);
    k.gain.exponentialRampToValueAtTime(g, t + 0.008);
    k.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);

    o.connect(k).connect(this.cik);
    o.start(t);
    o.stop(t + 0.13);
  }

  tok() {
    this.kabarcik(130, 0.3);
  }

  isle(hareket, musluk) {
    if (!this.acik) return;
    const t = this.c.currentTime;
    const k = Math.min(1, Math.max(0, hareket - 50) / 700);
    this.dalga.g.gain.setTargetAtTime(k * 1.5, t, 0.08);
    this.dalga.b.frequency.setTargetAtTime(280 + k * 900, t, 0.1);
    this.musluk.g.gain.setTargetAtTime(musluk ? 0.5 : 0, t, 0.08);
    if (Math.random() < k * 0.35 + (musluk ? 0.12 : 0)) {
      this.kabarcik(undefined, 0.03 + k * 0.05);
    }
  }
}
