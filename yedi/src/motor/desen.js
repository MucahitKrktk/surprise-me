// Tac Mahal'in taş kakmaları ve hat kuşağı: tuvale çizilip dokuya çevrilir
import * as THREE from 'three';

const dok = (c, o = {}) => {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 16;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  if (o.tekrar) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
  }
  return t;
};

const tuval = (w, h) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')];
};

const on = {};
const bir = (ad, f) => (on[ad] ??= f());

const R = {
  sap: '#2f4a3a',
  yap: '#4f6b45',
  kir: '#9c3a25',
  tur: '#c4702c',
  sari: '#c99a3e',
  kara: '#23221f',
};

function cicek(x, a, b, r, n = 6) {
  for (let i = 0; i < n; i++) {
    const t = (i / n) * 6.283;
    x.save();
    x.translate(a, b);
    x.rotate(t);
    x.fillStyle = i % 2 ? R.kir : R.tur;
    x.beginPath();
    x.ellipse(r * 0.58, 0, r * 0.5, r * 0.24, 0, 0, 7);
    x.fill();
    x.restore();
  }

  x.fillStyle = R.sari;
  x.beginPath();
  x.arc(a, b, r * 0.22, 0, 7);
  x.fill();
}

function yaprak(x, a, b, aci, l, renk) {
  x.save();
  x.translate(a, b);
  x.rotate(aci);
  x.fillStyle = renk;
  x.beginPath();
  x.moveTo(0, 0);
  x.quadraticCurveTo(l * 0.45, -l * 0.34, l, -l * 0.05);
  x.quadraticCurveTo(l * 0.5, l * 0.16, 0, 0);
  x.fill();
  x.restore();
}

function sarmal(x, cx, cy, r, a0, yon, s) {
  x.strokeStyle = R.sap;
  x.lineCap = 'round';
  let on_;

  for (let i = 0; i <= 90; i++) {
    const t = i / 90;
    const a = a0 + yon * t * 9.2;
    const q = r * Math.pow(1 - t, 0.85) + r * 0.05;
    const px = cx + Math.cos(a) * q;
    const py = cy + Math.sin(a) * q;
    if (on_) {
      x.lineWidth = s * (1.25 - t * 0.7);
      x.beginPath();
      x.moveTo(...on_);
      x.lineTo(px, py);
      x.stroke();
    }
    on_ = [px, py];
    if (i % 7 === 3 && t < 0.86) {
      const l = r * 0.36 * (1 - t * 0.55);
      yaprak(x, px, py, a + yon * 1.57 - yon * 0.9, l, i % 14 === 3 ? R.yap : R.kir);
      if (i % 14 === 3 && t < 0.6) {
        yaprak(x, px, py, a + yon * 1.57 + yon * 0.9, l * 0.8, R.sap);
      }
    }
  }

  cicek(x, cx, cy, r * 0.3);
}

export const kakma = () =>
  bir('kakma', () => {
    const [c, x] = tuval(1024, 1024);
    const S = 1024;
    const p = (u, v) => [u * S, (1 - v) * S];

    for (const [u, v, r, a, y] of [
      [0.76, 0.7, 0.185, 0.6, -1],
      [0.5, 0.875, 0.105, 1.2, 1],
      [0.905, 0.4, 0.082, 1.4, 1],
      [0.945, 0.915, 0.062, 3, -1],
      [0.33, 0.935, 0.058, 0.4, -1],
      [0.945, 0.235, 0.052, 1.4, -1],
      [0.2, 0.955, 0.036, 0.4, 1],
      [0.955, 0.12, 0.036, 1.4, 1],
      [0.66, 0.945, 0.05, 1, -1],
    ]) {
      sarmal(x, ...p(u, v), r * S, a, y, r * S * 0.075 + 1.5);
    }

    x.strokeStyle = R.sap;
    x.lineWidth = 7;
    x.beginPath();
    x.moveTo(...p(0.98, 0.02));
    x.bezierCurveTo(...p(0.9, 0.3), ...p(1.0, 0.5), ...p(0.93, 0.62));
    x.stroke();
    x.beginPath();
    x.moveTo(...p(0.08, 0.97));
    x.bezierCurveTo(...p(0.3, 0.88), ...p(0.5, 1.0), ...p(0.62, 0.84));
    x.stroke();
    x.strokeStyle = R.kara;
    x.lineWidth = 6;
    x.strokeRect(-20, 14, S + 6, S * 2);
    return dok(c);
  });

export const bordur = () =>
  bir('bordur', () => {
    const [c, x] = tuval(512, 512);
    for (const q of [0, 512]) {
      x.save();
      x.translate(q, 0);
      sarmal(x, 0, 256, 120, 0, 1, 9);
      x.restore();
    }
    sarmal(x, 256, 256, 120, 3.14, -1, 9);
    x.strokeStyle = R.kara;
    x.lineWidth = 7;
    for (const y of [24, 488]) {
      x.beginPath();
      x.moveTo(0, y);
      x.lineTo(512, y);
      x.stroke();
    }
    return dok(c, { tekrar: true });
  });

// Yâsîn suresinin başı: güney taçkapısının kuşağında da bu sure yazılıdır
const YASIN =
  'يسٓ ۝ وَالْقُرْآنِ الْحَكِيمِ ۝ إِنَّكَ لَمِنَ الْمُرْسَلِينَ ۝ عَلَىٰ صِرَاطٍ مُسْتَقِيمٍ ۝ تَنْزِيلَ الْعَزِيزِ الرَّحِيمِ ۝ لِتُنْذِرَ قَوْمًا مَا أُنْذِرَ آبَاؤُهُمْ فَهُمْ غَافِلُونَ';

export const hat = () =>
  bir('hat', () => {
    const [c, x] = tuval(8192, 192);
    const t = dok(c);

    const ciz = () => {
      x.clearRect(0, 0, 8192, 192);
      x.direction = 'rtl';
      x.textAlign = 'right';
      x.textBaseline = 'alphabetic';
      x.fillStyle = '#191816';
      x.font = '700 118px Amiri';
      const w = x.measureText(YASIN).width;
      x.save();
      x.translate(8150, 128);
      x.scale(8100 / w, 1);
      x.fillText(YASIN, 0, 0);
      x.restore();
      x.fillRect(0, 6, 8192, 4);
      x.fillRect(0, 182, 8192, 4);
      t.needsUpdate = true;
    };

    ciz();
    document.fonts
      ?.load('700 118px Amiri', 'يسٓ')
      .then(ciz)
      .catch(() => {});
    return t;
  });
