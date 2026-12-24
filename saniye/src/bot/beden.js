// Şey: üç nokta. Yan yana durur, yüze döner, bekler, işaret eder. Her dünyada başka maddeden.
const S = {
  nokta: [
    [-1, 0, 1],
    [0, 0, 1],
    [1, 0, 1],
  ],
  bekle: [
    [-1, 0, 1],
    [0, 0, 1],
    [1, 0, 1],
  ],
  yuz: [
    [-0.72, -0.35, 1],
    [0.72, -0.35, 1],
    [0, 0.72, 0.82],
  ],
  gulen: [
    [-0.75, -0.4, 1.05],
    [0.75, -0.4, 1.05],
    [0, 0.62, 1.15],
  ],
  saskin: [
    [-0.75, -0.5, 1.15],
    [0.75, -0.5, 1.15],
    [0, 0.78, 0.7],
  ],
  asagi: [
    [0, -0.95, 0.75],
    [0, 0, 0.95],
    [0, 1.05, 1.2],
  ],
};

export class Beden {
  constructor(tuval) {
    this.t = tuval;
    this.c = tuval.getContext('2d');
    this.n = S.bekle.map(([x, y, r]) => ({ x, y, r, vx: 0, vy: 0, a: 0 }));
    this.sekil = 'bekle';
    this.kirp = 0;
    this.son = 2;
    this.bak = { x: 0, y: 0 };
  }

  ol(s, sure = 0) {
    this.sekil = S[s] ? s : 'yuz';
    this.sure = sure;
  }

  ciz(t, dt, renk, dunya) {
    const { c } = this;
    const w = this.t.width;
    const h = this.t.height;
    const b = w * 0.205;
    const hd = S[this.sekil];
    const yuz = ['yuz', 'gulen', 'saskin'].includes(this.sekil);

    if (this.sure && (this.sure -= dt) <= 0) {
      this.sure = 0;
      this.sekil = 'bekle';
    }
    if (t > this.son) {
      this.kirp = 0.16;
      this.son = t + 2 + Math.random() * 3.5;
    }
    this.kirp = Math.max(0, this.kirp - dt);

    c.clearRect(0, 0, w, h);
    c.save();
    c.translate(w / 2, h / 2);
    c.fillStyle = renk;
    c.strokeStyle = renk;

    this.n.forEach((p, i) => {
      const [hx, hy, hr] = hd[i];
      const zip =
        this.sekil === 'bekle'
          ? -Math.max(0, Math.sin(t * 4.4 - i * 0.75)) * 0.42
          : this.sekil === 'asagi'
            ? Math.sin(t * 5 - i * 0.6) * 0.14
            : 0;

      const bx = yuz ? this.bak.x * 0.2 : 0;
      const by = yuz ? this.bak.y * 0.2 : 0;
      const k = 150;
      const s = 15;

      p.vx += ((hx + bx - p.x) * k - p.vx * s) * dt;
      p.vy += ((hy + zip + by - p.y) * k - p.vy * s) * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.r += (hr - p.r) * Math.min(1, dt * 12);

      const g = yuz && i === 2 && this.sekil === 'gulen' ? 1 : 0;
      p.a += (g - p.a) * Math.min(1, dt * 12);

      const x = p.x * b;
      const y = p.y * b;
      const r = p.r * b * 0.37;
      const kap = yuz && i < 2 && this.kirp > 0 ? 0.16 : 1;

      c.save();
      c.translate(x, y);

      if (p.a > 0.5) {
        c.lineWidth = r * 0.62;
        c.lineCap = 'round';
        c.beginPath();
        c.arc(0, -r * 0.9, r * 1.35, 0.25, Math.PI - 0.25);
        c.stroke();
      } else {
        c.scale(1, kap);
        this.madde(c, r, i, t, dunya);
      }

      c.restore();
    });

    c.restore();
  }

  madde(c, r, i, t, d) {
    c.beginPath();

    if (d === 4) {
      const n = 5 + i;
      const q = i * 1.7 + Math.sin(t * 0.7 + i) * 0.25;
      for (let k = 0; k < n; k++) {
        const a = q + (k / n) * 6.283;
        const m = r * (0.9 + 0.38 * Math.abs(Math.sin(k * 2.3 + i * 5)));
        c.lineTo(Math.cos(a) * m, Math.sin(a) * m);
      }
      c.closePath();
      c.fill();
    } else if (d === 3) {
      for (let k = 0; k <= 16; k++) {
        const a = (k / 16) * 6.283;
        const m = r * (1 + 0.24 * Math.sin(k * 5.1 + Math.floor(t * 14) * 1.9 + i));
        c.lineTo(Math.cos(a) * m, Math.sin(a) * m);
      }
      c.fill();
    } else if (d === 5) {
      c.lineWidth = r * 0.34;
      c.shadowColor = '#5cc8ff';
      c.shadowBlur = r * 1.6;
      c.arc(0, 0, r * 0.88, 0, 6.3);
      c.stroke();
    } else if (d === 0 || d === 2) {
      for (let k = 0; k <= 28; k++) {
        const a = (k / 28) * 6.283;
        const m = r * (1.02 + 0.09 * Math.sin(a * 2 + t * 2.2 + i) + 0.05 * Math.sin(a * 3 - t * 1.6));
        c.lineTo(Math.cos(a) * m, Math.sin(a) * m);
      }
      c.fill();
    } else if (d === 1) {
      c.arc(0, 0, r * 1.1, 0, 6.3);
      c.fill();
      c.globalCompositeOperation = 'destination-out';
      c.beginPath();
      c.arc(-r * 0.35, -r * 0.35, r * 0.3, 0, 6.3);
      c.fill();
    } else if (d === 6) {
      c.arc(0, 0, r * 1.05, 0, 6.3);
      c.fill();
      c.lineWidth = r * 0.16;
      c.globalAlpha = 0.6;
      c.beginPath();
      c.ellipse(0, 0, r * 1.7, r * 0.6, t * 1.4 + i * 2, 0, 6.3);
      c.stroke();
    } else {
      c.arc(0, 0, r, 0, 6.3);
      c.fill();
    }
  }
}
