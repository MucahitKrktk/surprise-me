// Dil ağı: egitim/dil.py ile eğitilen dönüştürücünün tarayıcıda çalışan hâli. Kütüphane yok, düz matris çarpımı.
export class Dil {
  constructor(bilgi) {
    Object.assign(this, {
      bilgi,
      D: bilgi.D,
      KAFA: bilgi.kafa,
      KAT: bilgi.kat,
      BAG: bilgi.bag,
      harf: [...bilgi.harf],
    });
    this.V = this.harf.length;
    this.no = new Map(this.harf.map((h, i) => [h, i]));
    this.sifirla();
  }

  // int8 + satır ölçekleri → Float32
  static coz(bilgi, tampon) {
    const satir = bilgi.sekil.reduce((t, [, [r]]) => t + r, 0);
    const olcek = new Float32Array(tampon, 0, satir);
    const g = new Int8Array(tampon, satir * 4);
    const W = {};
    let s = 0;
    let p = 0;
    for (const [ad, [r, c]] of bilgi.sekil) {
      const w = new Float32Array(r * c);
      for (let i = 0; i < r; i++, s++) {
        for (let j = 0; j < c; j++) {
          w[i * c + j] = g[p++] * olcek[s];
        }
      }
      W[ad] = w;
    }
    return W;
  }

  agirlik(W) {
    this.asil = W;
    this.W = W;
    this.kopuk = 0;
    this.sifirla();
  }

  // Ağın ipliklerini koparır: her ağırlığın sabit bir "kopma sırası" vardır.
  kopar(oran) {
    this.kopuk = oran;
    if (oran <= 0) {
      this.W = this.asil;
      return;
    }
    const W = {};
    let t = 1234567;
    for (const [ad, w] of Object.entries(this.asil)) {
      const k = new Float32Array(w.length);
      for (let i = 0; i < w.length; i++) {
        t = (Math.imul(t, 1103515245) + 12345) & 0x7fffffff;
        k[i] = t / 0x7fffffff < oran ? 0 : w[i];
      }
      W[ad] = k;
    }
    this.W = W;
  }

  sifirla() {
    this.T = 0;
    this.kasa = Array.from({ length: this.KAT }, () => ({
      k: new Float32Array(this.BAG * this.D),
      v: new Float32Array(this.BAG * this.D),
    }));
  }

  // Tek harf ilerlet; sıradaki harfin puanlarını döndürür. dikkat verilirse kafa başına ağırlıklar yazılır.
  adim(i, dikkat) {
    const { D, KAFA, W, T } = this;
    const d = D / KAFA;
    const x = new Float32Array(D);
    for (let j = 0; j < D; j++) {
      x[j] = W['e.weight'][i * D + j] + W['p.weight'][T * D + j];
    }

    for (let l = 0; l < this.KAT; l++) {
      const n1 = olcekle(x, W[`k.${l}.n1.g`]);
      const qkv = carp(W[`k.${l}.qkv.weight`], n1, 3 * D);
      const { k, v } = this.kasa[l];
      k.set(qkv.subarray(D, 2 * D), T * D);
      v.set(qkv.subarray(2 * D), T * D);
      const o = new Float32Array(D);

      for (let h = 0; h < KAFA; h++) {
        const a = new Float32Array(T + 1);
        for (let s = 0; s <= T; s++) {
          let t = 0;
          for (let j = h * d; j < (h + 1) * d; j++) {
            t += qkv[j] * k[s * D + j];
          }
          a[s] = t / Math.sqrt(d);
        }
        yumusat(a);
        for (let s = 0; s <= T; s++) {
          for (let j = h * d; j < (h + 1) * d; j++) {
            o[j] += a[s] * v[s * D + j];
          }
        }
        if (dikkat) {
          (dikkat[l] ??= [])[h] = a;
        }
      }

      const y = carp(W[`k.${l}.o.weight`], o, D);
      for (let j = 0; j < D; j++) {
        x[j] += y[j];
      }
      const m = carp(W[`k.${l}.a.weight`], olcekle(x, W[`k.${l}.n2.g`]), 4 * D);
      for (let j = 0; j < m.length; j++) {
        if (m[j] < 0) {
          m[j] = 0;
        }
      }
      const z = carp(W[`k.${l}.b.weight`], m, D);
      for (let j = 0; j < D; j++) {
        x[j] += z[j];
      }
    }

    this.T++;
    return carp(W['e.weight'], olcekle(x, W['n.g']), this.V);
  }

  olasilik(p, isi = 0.7) {
    return yumusat(p.map((v) => v / isi));
  }

  sec(p, r = Math.random()) {
    let t = 0;
    for (let i = 0; i < p.length; i++) {
      t += p[i];
      if (r < t) return i;
    }
    return p.length - 1;
  }

  temizle(s) {
    return [...s.toLocaleLowerCase('tr')].filter((h) => this.no.has(h) && h !== '\n').join('');
  }

  // Cümle başlat; ardından harf() ile harf harf üret.
  basla(bas = '') {
    this.sifirla();
    let p = this.adim(this.no.get('\n'));
    for (const h of [...bas].slice(0, this.BAG - 4)) {
      p = this.adim(this.no.get(h));
    }
    this.puan = p;
  }

  harfUret(isi = 0.7) {
    if (this.T >= this.BAG) return '\n';
    const i = this.sec(this.olasilik(this.puan, isi));
    if (this.harf[i] !== '\n') {
      this.puan = this.adim(i);
    }
    return this.harf[i];
  }

  uret(bas = '', isi = 0.7) {
    this.basla(bas);
    let s = bas;
    for (;;) {
      const h = this.harfUret(isi);
      if (h === '\n') return s;
      s += h;
    }
  }

  // Cümledeki her harfin hangi harflere baktığı: [harf][kat][kafa][geçmiş]
  dikkat(s) {
    this.sifirla();
    const o = [];
    for (const h of ['\n', ...s].slice(0, this.BAG)) {
      const a = [];
      this.adim(this.no.get(h), a);
      o.push(a);
    }
    return o;
  }
}

function carp(W, x, r) {
  const c = x.length;
  const o = new Float32Array(r);
  for (let i = 0, p = 0; i < r; i++) {
    let t = 0;
    for (let j = 0; j < c; j++) {
      t += W[p++] * x[j];
    }
    o[i] = t;
  }
  return o;
}

function olcekle(x, g) {
  let t = 0;
  for (const v of x) {
    t += v * v;
  }
  const k = 1 / Math.sqrt(t / x.length + 1e-5);
  return x.map((v, i) => v * g[i] * k);
}

export function yumusat(a) {
  let m = -Infinity;
  for (const v of a) {
    if (v > m) {
      m = v;
    }
  }
  let t = 0;
  for (let i = 0; i < a.length; i++) {
    t += a[i] = Math.exp(a[i] - m);
  }
  for (let i = 0; i < a.length; i++) {
    a[i] /= t;
  }
  return a;
}
