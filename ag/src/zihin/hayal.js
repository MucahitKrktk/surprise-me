// Hayal ağı: rastgele bir noktayı, istenen biçime doğru iten hızı söyler.
const DURAK = [8, 13, 15];

export class Hayal {
  constructor(v) {
    Object.assign(this, v);
    this.W = v.W.map((w) => Float32Array.from(w));
    this.b = v.b.map((w) => Float32Array.from(w));
  }

  hiz(x, y, t, c, o) {
    const g = [x, y];
    for (const k of this.fr) {
      const f = (k * Math.PI) / 1.5;
      g.push(Math.sin(x * f), Math.sin(y * f), Math.cos(x * f), Math.cos(y * f));
    }
    g.push(t, Math.sin(t * Math.PI), Math.cos(t * Math.PI), ...c);
    let a = Float32Array.from(g);

    for (let l = 0; l < 4; l++) {
      const W = this.W[l];
      const n = a.length;
      const r = this.boy[l + 1];
      const z = new Float32Array(r);

      for (let i = 0, p = 0; i < r; i++) {
        let s = this.b[l][i];
        for (let j = 0; j < n; j++) {
          s += W[p++] * a[j];
        }
        z[i] = l < 3 ? s / (1 + Math.exp(-s)) : s;
      }
      a = z;
    }

    o[0] = a[0];
    o[1] = a[1];
  }

  // Her iplik bir noktanın yolculuğu: başlangıç, yarı yol, varmadan hemen önce ve varış.
  yolculuk(adet, c, adim = 15, r = Math.random) {
    const cikis = new Float32Array(adet * 8);
    const v = [0, 0];

    for (let i = 0; i < adet; i++) {
      const u = Math.sqrt(-2 * Math.log(1 - r())) * 0.9;
      const f = r() * Math.PI * 2;
      let x = u * Math.cos(f);
      let y = u * Math.sin(f);
      cikis[i * 8] = x;
      cikis[i * 8 + 1] = y;

      for (let s = 0; s < adim; s++) {
        const a = 1 - (1 - s / adim) ** 1.5; // sona doğru adımlar küçülür: ayrıntı orada
        const h = 1 - (1 - (s + 1) / adim) ** 1.5 - a;
        this.hiz(x, y, a, c, v);
        x += v[0] * h;
        y += v[1] * h;
        const d = DURAK.indexOf(s + 1);
        if (d >= 0) {
          cikis[i * 8 + d * 2 + 2] = x;
          cikis[i * 8 + d * 2 + 3] = y;
        }
      }
    }

    return cikis;
  }
}
