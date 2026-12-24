// Açılış ve kapanış sayfası
import { kapiGeometrisi } from './yolculuk.js';

// İlk ve son sayfa: beyaz kâğıtta tek cümle. Cümlenin noktası gerçek bir delik;
// altından WebGL tuvali görünür. Tuval 2B olduğu için harfler her büyütmede keskin kalır.
const ILK = ['Bu sitede görülecek', 'hiçbir şey yok'];
const SON = ['Meğer bir noktada', 'her şey varmış'];

export class Sayfa {
  constructor(tuval) {
    this.tuval = tuval;
    this.c = tuval.getContext('2d');
    this.anahtar = '';
  }

  boyutla(w, h) {
    this.w = w;
    this.h = h;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.tuval.width = Math.round(w * this.dpr);
    this.tuval.height = Math.round(h * this.dpr);
    this.anahtar = '';
    this.olc();
  }

  olc() {
    const { c, w, h } = this;
    const px = Math.max(28, Math.min(w * (w < h ? 0.093 : 0.071), h * 0.15, 118));
    this.px = px;
    c.setTransform(1, 0, 0, 1, 0, 0);
    this.yazi = `460 ${px}px "Literata Variable", Georgia, serif`;
    c.font = this.yazi;
    const kur = (satirlar) => {
      const enler = satirlar.map((s) => c.measureText(s).width);
      const r = px * 0.083;
      const sol = Math.max(w * 0.07, (w - Math.max(enler[0], enler[1] + r * 3)) / 2);
      const y1 = h * 0.47;
      const y2 = y1 + px * 1.16;
      return { satirlar, sol, y1, y2, nokta: { x: sol + enler[1] + r * 1.55, y: y2 - r, r } };
    };
    this.ilk = kur(ILK);
    this.son = kur(SON);
  }

  // Noktanın yeri: yükseklik birimi, orijin ortada, y yukarı.
  kapi(hangi) {
    const n = this[hangi].nokta;
    return { x: (n.x - this.w / 2) / this.h, y: -(n.y - this.h / 2) / this.h, r: n.r / this.h };
  }

  ciz(hangi, m) {
    const anahtar = `${hangi}|${m.toFixed(5)}`;
    if (anahtar === this.anahtar) return;
    this.anahtar = anahtar;
    const { c, w, h, dpr } = this;
    this.tuval.style.visibility = hangi && m < 0.995 ? 'visible' : 'hidden';
    if (!hangi || m >= 0.995) return;
    const y = this[hangi];
    const g = kapiGeometrisi(this.kapi(hangi), m, w / h);
    const mx = g.x * h + w / 2;
    const my = h / 2 - g.y * h;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.globalCompositeOperation = 'source-over';
    c.fillStyle = '#ffffff';
    c.fillRect(0, 0, w, h);
    c.save();
    c.translate(mx, my);
    c.scale(g.buyutme, g.buyutme);
    c.translate(-y.nokta.x, -y.nokta.y);
    c.font = this.yazi;
    c.fillStyle = '#17150f';
    // Çok büyüyünce ekranda zaten yalnızca son harf kalıyor.
    if (g.buyutme < 40) {
      c.fillText(y.satirlar[0], y.sol, y.y1);
      c.fillText(y.satirlar[1], y.sol, y.y2);
    }
    c.restore();
    c.globalCompositeOperation = 'destination-out';
    c.beginPath();
    c.arc(mx, my, g.r * h, 0, Math.PI * 2);
    c.fill();
  }
}
