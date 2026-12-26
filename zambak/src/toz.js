// Polen lekesi: imlece bulaşır, sonraki dünyalarda da ekranda kalır, bantla kalkar
const $ = (s) => document.querySelector(s);
const TON = ['#c4560e', '#a83c06', '#e07a1a', '#8a3208'];

export class Toz {
  constructor(ses) {
    this.t = $('#toz');
    this.c = this.t.getContext('2d');
    this.dug = $('#bant');
    this.ses = ses;
    this.yuk = 0;
    this.kutu = null;
    this.dug.addEventListener('click', () => this.bantla());
  }

  boyut(w, h) {
    const px = Math.min(devicePixelRatio || 1, 2);
    const eski = this.kutu && this.t.width ? this.t : null;
    let k = null;
    if (eski) {
      k = document.createElement('canvas');
      [k.width, k.height] = [eski.width, eski.height];
      k.getContext('2d').drawImage(eski, 0, 0);
    }
    [this.t.width, this.t.height] = [w * px, h * px];
    if (k) {
      this.c.drawImage(k, 0, 0, this.t.width, this.t.height);
      this.kutu = [0, 0, w, h];
    }
    this.c.scale(px, px);
    [this.w, this.h, this.px] = [w, h, px];
  }

  bulas() {
    const ilk = this.yuk < 200;
    this.yuk = 1500;
    return ilk;
  }

  // İmlecin geçtiği yere toz döker
  sur(x, y) {
    const [a, b] = this.son ?? [x, y];
    this.son = [x, y];
    if (this.yuk <= 0) {
      return;
    }
    const d = Math.min(400, Math.hypot(x - a, y - b));
    const n = Math.ceil(d / 5);
    const { c } = this;
    for (let i = 1; i <= n; i++) {
      const [q, w] = [a + ((x - a) * i) / n, b + ((y - b) * i) / n];
      const g = Math.min(1, this.yuk / 900);
      c.globalAlpha = 0.1 * g;
      c.fillStyle = TON[0];
      c.beginPath();
      c.arc(q, w, 11, 0, 7);
      c.fill();
      for (let k = 0; k < 15 * g; k++) {
        const r = Math.abs(Math.random() + Math.random() + Math.random() - 1.5) * 24;
        const f = Math.random() * 6.28;
        c.globalAlpha = 0.45 + Math.random() * 0.5;
        c.fillStyle = TON[(Math.random() * 4) | 0];
        c.beginPath();
        c.arc(q + Math.cos(f) * r, w + Math.sin(f) * r, 0.5 + Math.random() * 1.3, 0, 7);
        c.fill();
      }
    }
    this.yuk -= d;
    const k = this.kutu ?? [x, y, x, y];
    this.kutu = [Math.min(k[0], a, x), Math.min(k[1], b, y), Math.max(k[2], a, x), Math.max(k[3], b, y)];
    this.dug.hidden = false;
  }

  // Lekenin üstüne şeritler yapışır, tozu alıp kalkar
  bantla() {
    if (!this.kutu) {
      return;
    }
    const [, y0, , y1] = this.kutu;
    const n = Math.max(1, Math.min(5, Math.ceil((y1 - y0 + 60) / 150)));
    const boy = (y1 - y0 + 60) / n;
    const { t, px, w } = this;
    this.yuk = 0;
    this.kutu = null;
    this.dug.hidden = true;
    for (let i = 0; i < n; i++) {
      const y = y0 - 30 + i * boy;
      const s = document.createElement('canvas');
      [s.width, s.height] = [w * px, Math.ceil((boy + 12) * px)];
      s.className = 'serit';
      s.style.cssText = `top:${y - 6}px;height:${boy + 12}px;width:${w}px`;
      const c = s.getContext('2d');
      c.fillStyle = 'rgba(244,232,196,.5)';
      c.fillRect(0, 0, s.width, s.height);
      for (let k = 0; k < 60; k++) {
        c.fillStyle = `rgba(255,255,255,${Math.random() * 0.13})`;
        c.fillRect(0, Math.random() * s.height, s.width, 1 + Math.random() * 5);
      }
      $('#bantlar').append(s);
      const yap = s.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], {
        duration: 420,
        delay: i * 130,
        fill: 'both',
        easing: 'ease-in-out',
      });
      setTimeout(() => this.ses('bant'), i * 130);
      yap.finished.then(async () => {
        c.drawImage(t, 0, (y - 6) * px, s.width, s.height, 0, 0, s.width, s.height);
        this.c.clearRect(0, y - 6, w, boy + 12);
        await new Promise((r) => setTimeout(r, 260));
        this.ses('sok');
        await s.animate(
          [
            { clipPath: 'inset(0 0 0 0)', transform: 'none' },
            {
              clipPath: 'inset(0 0 0 0)',
              transform: `translate(${w * 0.35}px, -${60 + i * 20}px) rotate(-14deg)`,
              offset: 0.45,
            },
            { clipPath: 'inset(0 0 0 0)', transform: `translate(${w * 1.5}px, -340px) rotate(-38deg)` },
          ],
          { duration: 900, easing: 'ease-in', fill: 'both' },
        ).finished;
        s.remove();
      });
    }
  }
}
