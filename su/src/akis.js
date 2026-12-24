// Su: parçacık + ızgara (FLIP). Birim CSS pikseli, y aşağı doğru, saniye.
// Su parçacıktır; pencere daralınca parçacık azalmaz, o yüzden su yükselir.
const UST = 6; // pencerenin üstünde, havada kalan ızgara satırları

const KATI = 0;
const HAVA = 1;
const SU = 2;

const DOLU = 3.2; // dingin suda göz başına parçacık

export class Sivi {
  constructor(W, H, h, enCok) {
    this.h = h;
    this.r = h * 0.3;
    this.enCok = enCok;
    this.n = 0;
    this.p = new Float32Array(enCok * 2);
    this.v = new Float32Array(enCok * 2);
    this.kapi = { sol: null, sag: null }; // komşu pencereye açılan aralık [y0, y1]
    this.delik = null; // tabandaki tıpa deliği [x0, x1]
    this.cikan = []; // bu adımda dışarı çıkanlar: x, y, vx, vy
    this.itme = []; // {x, y, r, vx, vy, k}: suyu iten cisimler
    this.boyutla(W, H);
  }

  get alan() {
    return (this.h * this.h) / DOLU;
  } // bir parçacığın kapladığı px²

  boyutla(W, H) {
    this.W = W;
    this.H = H;
    const h = this.h;
    this.nx = Math.ceil(W / h) + 2;
    this.ny = Math.ceil(H / h) + UST + 1;
    const N = this.nx * this.ny;
    for (const k of ['u', 'w', 'du', 'dw', 'eu', 'ew', 'yog']) {
      this[k] = new Float32Array(N);
    }
    this.s = new Uint8Array(N);
    this.tur = new Uint8Array(N);
    this.liste = new Int32Array(N);
    this.yuzey = new Float32Array(this.nx).fill(H);
    const q = this.r * 2.2;
    this.q = q;
    this.px = Math.ceil((W + 2 * h) / q) + 1;
    this.py = Math.ceil((H + UST * h + h) / q) + 1;
    this.ilk = new Int32Array(this.px * this.py + 1);
    this.sira = new Int32Array(this.enCok);
  }

  // Kap daraldıysa suyu hacmini koruyarak sık: eni ne kadar kısaldıysa boyu o kadar uzar
  yeniBoyut(W, H, dx = 0, dy = 0) {
    const { p, n, W: W0, H: H0 } = this;
    const k = W < W0 ? W / W0 : 1;
    const kay = W < W0 ? 0 : -dx;
    const dip = W < W0 ? H - H0 : -dy; // taban suyla birlikte iner, kalkar
    for (let i = 0; i < n; i++) {
      p[i * 2] = p[i * 2] * k + kay;
      p[i * 2 + 1] = W < W0 || H < H0 ? H - (H0 - p[i * 2 + 1]) / k : p[i * 2 + 1] + dip;
    }
    this.boyutla(W, H);
  }

  ekle(x, y, vx = 0, vy = 0) {
    if (this.n >= this.enCok) return false;
    const i = this.n++ * 2;

    this.p[i] = x;
    this.p[i + 1] = y;
    this.v[i] = vx;
    this.v[i + 1] = vy;

    return true;
  }

  sil(i) {
    const s = --this.n * 2;
    const { p, v } = this;
    i *= 2;

    p[i] = p[s];
    p[i + 1] = p[s + 1];
    v[i] = v[s];
    v[i + 1] = v[s + 1];
  }

  doldur(yukseklik) {
    const dx = 2 * this.r;
    const dy = Math.sqrt(3) * this.r;
    for (let y = this.H - this.r, k = 0; y > this.H - yukseklik; y -= dy, k++) {
      for (let x = this.r + (k % 2) * this.r; x < this.W - this.r * 0.5; x += dx) {
        if (!this.ekle(x, y)) return;
      }
    }
  }

  vur(dvx, dvy) {
    const { v, n } = this;
    for (let i = 0; i < n; i++) {
      v[i * 2] += dvx;
      v[i * 2 + 1] += dvy;
    }
  }

  adim(dt, gx, gy) {
    this.cikan.length = 0;
    this.#yurut(dt, gx, gy);
    this.#ayir();
    this.#duvar();
    this.#izgaraya();
    for (const o of this.itme) {
      this.#it(o);
    }
    this.#coz(28);
    this.#parcaciga(0.93);
    this.#yuzeyBul();
  }

  #yurut(dt, gx, gy) {
    const { p, v } = this;
    const en = (this.h * 1.8) / dt;

    for (let i = 0; i < this.n * 2; i += 2) {
      let a = v[i] + gx * dt;
      let b = v[i + 1] + gy * dt;
      const m = Math.hypot(a, b);
      if (m > en) {
        a *= en / m;
        b *= en / m;
      }
      v[i] = a;
      v[i + 1] = b;
      p[i] += a * dt;
      p[i + 1] += b * dt;
    }
  }

  #ayir() {
    const { p, n, ilk, sira, q, px, py, h } = this;
    const md = 2 * this.r;
    const md2 = md * md;

    ilk.fill(0);
    const goz = (i) =>
      Math.min(px - 1, Math.max(0, ((p[i * 2] + h) / q) | 0)) * py +
      Math.min(py - 1, Math.max(0, ((p[i * 2 + 1] + UST * h) / q) | 0));
    for (let i = 0; i < n; i++) {
      ilk[goz(i)]++;
    }
    let t = 0;
    for (let c = 0; c < px * py; c++) {
      t += ilk[c];
      ilk[c] = t;
    }
    ilk[px * py] = t;
    for (let i = 0; i < n; i++) {
      sira[--ilk[goz(i)]] = i;
    }

    for (let i = 0; i < n; i++) {
      const x = p[i * 2];
      const y = p[i * 2 + 1];
      const cx = ((x + h) / q) | 0;
      const cy = ((y + UST * h) / q) | 0;
      const y0 = Math.max(cy - 1, 0);
      const y1 = Math.min(cy + 1, py - 1);

      for (let a = Math.max(cx - 1, 0); a <= Math.min(cx + 1, px - 1); a++) {
        for (let j = ilk[a * py + y0]; j < ilk[a * py + y1 + 1]; j++) {
          const k = sira[j];
          if (k <= i) continue;

          let dx = p[k * 2] - p[i * 2];
          let dy = p[k * 2 + 1] - p[i * 2 + 1];
          let d2 = dx * dx + dy * dy;

          if (d2 > md2) continue;
          if (d2 < 1e-6) {
            dx = 0.01 * ((k % 7) - 3) || 0.01;
            dy = 0.01 * ((k % 5) - 2);
            d2 = dx * dx + dy * dy;
          }
          const d = Math.sqrt(d2);
          const s = (0.5 * (md - d)) / d;

          p[i * 2] -= dx * s;
          p[i * 2 + 1] -= dy * s;
          p[k * 2] += dx * s;
          p[k * 2 + 1] += dy * s;
        }
      }
    }
  }

  #duvar() {
    const { p, v, W, H, h, kapi, delik } = this;
    const r = this.r * 0.9;

    for (let i = this.n - 1; i >= 0; i--) {
      const a = i * 2;
      const x = p[a];
      const y = p[a + 1];
      let cik = y < -(UST - 1) * h;

      if (y < 0) {
        if (x < -h * 0.4 || x > W + h * 0.4) {
          cik = true;
        }
      } // ağızdan taştı
      else {
        if (x < r) {
          if (kapi.sol && y > kapi.sol[0] && y < kapi.sol[1]) {
            cik ||= x < 0;
          } else {
            p[a] = r;
            if (v[a] < 0) {
              v[a] = 0;
            }
          }
        } else if (x > W - r) {
          if (kapi.sag && y > kapi.sag[0] && y < kapi.sag[1]) {
            cik ||= x > W;
          } else {
            p[a] = W - r;
            if (v[a] > 0) {
              v[a] = 0;
            }
          }
        }

        if (y > H - r) {
          if (delik && x > delik[0] && x < delik[1]) {
            cik ||= y > H;
          } else {
            p[a + 1] = H - r;
            if (v[a + 1] > 0) {
              v[a + 1] = 0;
            }
          }
        }
      }

      if (cik || !(x === x && y === y)) {
        this.cikan.push(x, y, v[a], v[a + 1]);
        this.sil(i);
      }
    }
  }

  // Göz duvar mı, geçit mi? Duvar yalnızca pencerenin iki yanı ve tabanı; ağzı açık.
  #duvarlar() {
    const { s, nx, ny, h, W, H, kapi, delik } = this;
    s.fill(1);

    for (let j = UST; j < ny; j++) {
      const y = (j - UST + 0.5) * h;
      if (!(kapi.sol && y > kapi.sol[0] && y < kapi.sol[1])) {
        s[j] = 0;
      }
      if (!(kapi.sag && y > kapi.sag[0] && y < kapi.sag[1])) {
        s[(nx - 1) * ny + j] = 0;
        if ((nx - 2 - 0.5) * h > W) {
          s[(nx - 2) * ny + j] = 0;
        }
      }
    }

    for (let i = 0; i < nx; i++) {
      const x = (i - 0.5) * h;
      if (!(delik && x > delik[0] - h * 0.3 && x < delik[1] + h * 0.3)) {
        s[i * ny + ny - 1] = 0;
        if ((ny - 1 - UST - 0.5) * h > H) {
          s[i * ny + ny - 2] = 0;
        }
      }
    }
  }

  #izgaraya() {
    const { p, v, n, nx, ny, h, u, w, du, dw, s, tur, yog } = this;
    const ih = 1 / h;
    this.#duvarlar();

    u.fill(0);
    w.fill(0);
    du.fill(0);
    dw.fill(0);
    yog.fill(0);

    for (let i = 0; i < nx * ny; i++) {
      tur[i] = s[i] ? HAVA : KATI;
    }

    for (let i = 0; i < n; i++) {
      const X = Math.min(nx - 1.01, Math.max(0, p[i * 2] * ih + 1));
      const Y = Math.min(ny - 1.01, Math.max(0, p[i * 2 + 1] * ih + UST));
      const c = (X | 0) * ny + (Y | 0);
      if (tur[c] === HAVA) {
        tur[c] = SU;
      }
      this.#dagit(yog, null, X - 0.5, Y - 0.5, 1);
      this.#dagit(u, du, X, Y - 0.5, v[i * 2]);
      this.#dagit(w, dw, X - 0.5, Y, v[i * 2 + 1]);
    }

    for (let i = 0; i < nx * ny; i++) {
      if (du[i] > 0) {
        u[i] /= du[i];
      }
      if (dw[i] > 0) {
        w[i] /= dw[i];
      }
    }
    this.eu.set(u);
    this.ew.set(w);
  }

  #dagit(f, d, X, Y, k) {
    const { nx, ny } = this;
    const a = Math.min(nx - 2, Math.max(0, Math.floor(X)));
    const b = Math.min(ny - 2, Math.max(0, Math.floor(Y)));

    const tx = Math.min(1, Math.max(0, X - a));
    const ty = Math.min(1, Math.max(0, Y - b));
    const c = a * ny + b;

    const w0 = (1 - tx) * (1 - ty);
    const w1 = (1 - tx) * ty;
    const w2 = tx * (1 - ty);
    const w3 = tx * ty;

    f[c] += w0 * k;
    f[c + 1] += w1 * k;
    f[c + ny] += w2 * k;
    f[c + ny + 1] += w3 * k;

    if (d) {
      d[c] += w0;
      d[c + 1] += w1;
      d[c + ny] += w2;
      d[c + ny + 1] += w3;
    }
  }

  // Bir cismin hızını suya geçir
  #it({ x, y, r, vx, vy, k = 0.5 }) {
    const { nx, ny, h, u, w } = this;

    const X = x / h + 1;
    const Y = y / h + UST;
    const R = r / h;

    for (let i = Math.max(1, Math.floor(X - R)); i <= Math.min(nx - 2, X + R); i++) {
      for (let j = Math.max(1, Math.floor(Y - R)); j <= Math.min(ny - 2, Y + R); j++) {
        const e = 1 - Math.hypot(i + 0.5 - X, j + 0.5 - Y) / (R + 0.5);
        if (e <= 0) continue;
        const c = i * ny + j;
        const q = Math.min(1, e * 2) * k;
        u[c] += (vx - u[c]) * q;
        w[c] += (vy - w[c]) * q;
      }
    }
  }

  #coz(tekrar) {
    const { nx, ny, u, w, s, tur, liste, yog } = this;
    let m = 0;

    for (let i = 0; i < nx; i++) {
      for (let j = 0; j < ny; j++) {
        const c = i * ny + j;
        if (!s[c] || (i > 0 && !s[c - ny])) {
          u[c] = 0;
        }
        if (!s[c] || (j > 0 && !s[c - 1])) {
          w[c] = 0;
        }
        if (tur[c] === SU && i > 0 && j > 0 && i < nx - 1 && j < ny - 1) {
          liste[m++] = c;
        }
      }
    }

    for (let t = 0; t < tekrar; t++) {
      for (let q = 0; q < m; q++) {
        const c = liste[q];
        const a = s[c - ny];
        const b = s[c + ny];
        const d = s[c - 1];
        const e = s[c + 1];
        const S = a + b + d + e;

        if (!S) continue;
        let div = u[c + ny] - u[c] + w[c + 1] - w[c];
        const sik = yog[c] - DOLU;
        if (sik > 0) {
          div -= sik * this.h * 1.1;
        } // sıkışan su genişlemek ister
        const k = (-div / S) * 1.9;

        u[c] -= a * k;
        u[c + ny] += b * k;
        w[c] -= d * k;
        w[c + 1] += e * k;
      }
    }
  }

  #parcaciga(flip) {
    const { p, v, n, ny, nx, h, u, w, eu, ew, du, dw } = this;
    const ih = 1 / h;

    for (let i = 0; i < n; i++) {
      const X = p[i * 2] * ih + 1;
      const Y = p[i * 2 + 1] * ih + UST;

      for (let e = 0; e < 2; e++) {
        const f = e ? w : u;
        const g = e ? ew : eu;
        const d = e ? dw : du;

        const x = e ? X - 0.5 : X;
        const y = e ? Y : Y - 0.5;

        const a = Math.min(nx - 2, Math.max(0, Math.floor(x)));
        const b = Math.min(ny - 2, Math.max(0, Math.floor(y)));
        const c = a * ny + b;

        const tx = Math.min(1, Math.max(0, x - a));
        const ty = Math.min(1, Math.max(0, y - b));

        const w0 = d[c] > 0 ? (1 - tx) * (1 - ty) : 0;
        const w1 = d[c + 1] > 0 ? (1 - tx) * ty : 0;
        const w2 = d[c + ny] > 0 ? tx * (1 - ty) : 0;
        const w3 = d[c + ny + 1] > 0 ? tx * ty : 0;

        const t = w0 + w1 + w2 + w3;
        if (t <= 0) continue;
        const pic = (w0 * f[c] + w1 * f[c + 1] + w2 * f[c + ny] + w3 * f[c + ny + 1]) / t;
        const fark =
          (w0 * (f[c] - g[c]) +
            w1 * (f[c + 1] - g[c + 1]) +
            w2 * (f[c + ny] - g[c + ny]) +
            w3 * (f[c + ny + 1] - g[c + ny + 1])) /
          t;
        v[i * 2 + e] = (1 - flip) * pic + flip * (v[i * 2 + e] + fark);
      }
    }
  }

  // Her sütunda tabandan başlayan suyun üst sınırı
  #yuzeyBul() {
    const { nx, ny, yog, h, H, yuzey } = this;
    for (let i = 1; i < nx - 1; i++) {
      let j = ny - 2;
      while (j > 0 && yog[i * ny + j] > DOLU * 0.45) {
        j--;
      }
      const e = Math.min(1, yog[i * ny + j] / (DOLU * 0.9));
      yuzey[i] = Math.min(H, (j + 1 - UST - e) * h);
    }
    yuzey[0] = yuzey[1];
    yuzey[nx - 1] = yuzey[nx - 2];
  }

  yuzeyde(x) {
    const X = Math.min(this.nx - 2.01, Math.max(1, x / this.h + 0.5));
    const a = X | 0;
    return this.yuzey[a] + (this.yuzey[a + 1] - this.yuzey[a]) * (X - a);
  }

  ortYuzey(x0 = 0, x1 = this.W) {
    let t = 0;
    let k = 0;
    for (
      let i = Math.max(1, Math.floor(x0 / this.h) + 1);
      i <= Math.min(this.nx - 2, Math.ceil(x1 / this.h));
      i++
    ) {
      t += this.yuzey[i];
      k++;
    }
    return k ? t / k : this.H;
  }

  // O noktada ne kadar su var (0..1) ve hızı
  ornek(x, y, o = {}) {
    const { nx, ny, h, yog, u, w } = this;

    const i = Math.min(nx - 2, Math.max(1, Math.floor(x / h + 1)));
    const j = Math.min(ny - 2, Math.max(1, Math.floor(y / h + UST)));
    const c = i * ny + j;

    o.su = Math.min(1, yog[c] / (DOLU * 0.8));
    o.vx = o.su > 0.05 ? (u[c] + u[c + ny]) / 2 : 0;
    o.vy = o.su > 0.05 ? (w[c] + w[c + 1]) / 2 : 0;
    return o;
  }

  hareket() {
    const { v, n } = this;
    let t = 0;
    for (let i = 0; i < n; i += 4) {
      t += v[i * 2] ** 2 + v[i * 2 + 1] ** 2;
    }
    return n ? Math.sqrt(t / (n / 4)) : 0;
  }
}
