// Tel sesi: Karplus–Strong. Her harf bir perde; hicaz dizisinden seçilir.
const DIZI = [0, 1, 4, 5, 7, 8, 10];

export class Ses {
  constructor() {
    this.acik = false;
  }

  ac() {
    this.c ??= new AudioContext();
    this.c.resume();
    this.acik = true;
    if (this.tel) return;
    const { sampleRate: sr } = this.c;
    this.cik = this.c.createDynamicsCompressor();
    const g = this.c.createGain();
    g.gain.value = 0.5;
    this.cik.connect(g).connect(this.c.destination);
    this.tel = [];

    for (let o = 0; o < 3; o++) {
      for (const y of DIZI) {
        const f = 146.83 * 2 ** (o + y / 12);
        const n = Math.round(sr / f);
        const b = this.c.createBuffer(1, sr * 1.6, sr);
        const d = b.getChannelData(0);

        let s = 0;
        for (let i = 0; i < d.length; i++) {
          if (i < n) {
            s = s * 0.45 + (Math.random() * 2 - 1) * 0.55;
            d[i] = s;
          } else {
            d[i] = (d[i - n] * 0.52 + d[Math.max(0, i - n - 1)] * 0.48) * 0.9965;
          }
        }
        this.tel.push(b);
      }
    }
  }

  kapat() {
    this.acik = false;
    this.c?.suspend();
  }

  cal(k, guc = 0.2, kay = 0) {
    if (!this.acik) return;
    const s = this.c.createBufferSource();
    const g = this.c.createGain();
    s.buffer = this.tel[((k % this.tel.length) + this.tel.length) % this.tel.length];
    s.playbackRate.value = 1 + kay;
    g.gain.value = guc;
    s.connect(g).connect(this.cik);
    s.start();
  }
}
