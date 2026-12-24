// Ağın sesi: konuştuğu her harf kumaşa çarpı işiyle işlenir. İlmekler, ağ ne kadar acemiyse o kadar savruk.
const Y = 16;

export class Kanavice {
  constructor(tuval) {
    this.t = tuval;
    this.c = tuval.getContext('2d');
    this.harfler = new Map();
    this.satirlar = [];
    this.savruk = 1;
    this.renk = '#fff';
    this.hucre = 6;
  }

  // Piksel yazı tipini kendi ızgarasında okuyup ilmek listesine çevir.
  harf(h) {
    if (this.harfler.has(h)) return this.harfler.get(h);
    const t = document.createElement('canvas');
    t.width = 24;
    t.height = 24;
    const c = t.getContext('2d', { willReadFrequently: true });
    c.font = `${Y}px "Jersey 10"`;
    c.fillText(h, 2, 16);
    const en = Math.max(3, Math.round(c.measureText(h).width));
    const d = c.getImageData(0, 0, 24, 24).data;
    const n = [];
    for (let y = 0; y < 24; y++) {
      for (let x = 0; x < 24; x++) {
        if (d[(y * 24 + x) * 4 + 3] > 120) {
          n.push([x - 2, y - 16, Math.random() - 0.5, Math.random() - 0.5, Math.random()]);
        }
      }
    }
    const o = { n, en };
    if (document.fonts.check(this.harfFont)) {
      this.harfler.set(h, o);
    }
    return o;
  }

  get harfFont() {
    return `${Y}px "Jersey 10"`;
  }

  boyutla(w, h) {
    this.w = w;
    this.h = h;
    this.dpr = Math.min(devicePixelRatio || 1, 2);
    this.t.width = Math.round(w * this.dpr);
    this.t.height = Math.round(h * this.dpr);
    this.ilmekler = null;
  }

  olcu(s) {
    let t = 0;
    for (const h of s) {
      t += this.harf(h).en;
    }
    return t;
  }

  sar(s, enCok) {
    const o = [];
    let a = '';
    for (const k of s.split(' ')) {
      const b = a ? `${a} ${k}` : k;
      if (a && this.olcu(b) > enCok) {
        o.push(a);
        a = k;
      } else {
        a = b;
      }
    }
    o.push(a);

    // Boşluksuz uzun anlamsız diziler de satıra sığsın
    return o.flatMap((l) => {
      const p = [];
      let q = '';
      for (const h of l) {
        if (this.olcu(q + h) > enCok) {
          p.push(q);
          q = '';
        }
        q += h;
      }
      p.push(q);
      return p;
    });
  }

  ilmek() {
    const { hucre, dpr, renk } = this;
    const a = `${hucre}|${dpr}|${renk}`;
    if (this.ilmekler?.a === a) return this.ilmekler.t;
    const b = hucre * dpr;
    const t = document.createElement('canvas');
    const B = Math.ceil(b * 1.5);
    t.width = t.height = B;
    const c = t.getContext('2d');
    c.translate(B / 2, B / 2);
    const r = b * 0.36;

    for (const [s, p] of [
      [-1, 0.8],
      [1, 1],
    ]) {
      c.lineCap = 'round';
      c.strokeStyle = 'rgba(0,0,0,.28)';
      c.lineWidth = b * 0.44;

      c.beginPath();
      c.moveTo(-r, -r * s + b * 0.07);
      c.lineTo(r, r * s + b * 0.07);
      c.stroke();

      c.strokeStyle = renk;
      c.lineWidth = b * 0.35;

      c.beginPath();
      c.moveTo(-r, -r * s);
      c.lineTo(r, r * s);
      c.stroke();

      c.strokeStyle = `rgba(0,0,0,${0.16 + (1 - p) * 0.6})`;
      c.lineWidth = b * 0.07;
      if (b > 7) {
        for (let i = -1; i <= 1; i++) {
          const x = i * r * 0.62;
          c.beginPath();
          c.moveTo(x - b * 0.05, x * s - b * 0.12 * s);
          c.lineTo(x + b * 0.1, x * s + b * 0.1 * s);
          c.stroke();
        }
      }
    }

    this.ilmekler = { a, t };
    return t;
  }

  // satirlar: [{ s, o (görünürlük) }], yerlesim: x, y (sol üst), satır aralığı ızgara birimi
  ciz(satirlar, x0, y0, t, orta = false, aralik = 15) {
    const { c, dpr, hucre } = this;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, this.t.width, this.t.height);
    const im = this.ilmek();
    const B = im.width;
    const b = hucre * dpr;
    const sv = this.savruk;

    satirlar.forEach((l, j) => {
      if (l.o <= 0.01) return;
      let x = orta ? -this.olcu(l.s) / 2 : 0;
      const taban = (j + 1) * aralik - 4;
      let i = 0;

      for (const h of l.s) {
        const g = this.harf(h);
        const yas = l.yas ? Math.min(1, Math.max(0, (t - l.yas[i]) * 5)) : 1;

        for (const [px, py, r1, r2, r3] of g.n) {
          if (yas < 1 && r3 > yas) continue;
          const f = sv * (1 + Math.sin(t * 1.4 + r3 * 30) * 0.35);
          const X = x0 * dpr + (x + px + 0.5 + r1 * f * 2.4) * b;
          const Yy = y0 * dpr + (taban + py + 0.5 + r2 * f * 2.4) * b;

          if (sv > 0.25 || l.o < 1) {
            c.globalAlpha = l.o;
            const a = r1 * sv * 2.2;
            c.setTransform(Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a), X, Yy);
            c.drawImage(im, -B / 2, -B / 2);
          } else {
            c.globalAlpha = 1;
            c.setTransform(1, 0, 0, 1, 0, 0);
            c.drawImage(im, Math.round(X - B / 2), Math.round(Yy - B / 2));
          }
        }

        x += g.en;
        i++;
      }
    });

    c.globalAlpha = 1;
  }
}
