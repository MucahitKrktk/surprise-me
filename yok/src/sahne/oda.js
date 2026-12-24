// Oda: yavaş yavaş değişen dört şey
import { lab, rgb, css, kar, kis } from '../renk.js';
import { daire, TAU, tuvalYap } from '../cizim.js';

export const SURE = 24;
const kr = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

const ara = (a, b, t) => {
  const p = lab(kr(a));
  const q = lab(kr(b));
  return css(rgb([0, 1, 2].map((i) => kar(p[i], q[i], t))));
};

// Dört değişim: ad, dokunma alanı (1200×700 düzleminde), başladığı ve bittiği an
export const DEGISIM = [
  { ad: 'halı', alan: [[190, 560, 1010, 690]], u: [0, 0.8] },
  { ad: 'koltuk', alan: [[330, 340, 830, 580]], u: [0.1, 0.95] },
  { ad: 'lamba', alan: [[925, 170, 1085, 560]], u: [0.15, 0.9] },
  { ad: 'kedi', alan: [[80, 470, 262, 604]], u: [0.2, 1] },
];

export const pay = (i, t) => {
  const [a, b] = DEGISIM[i].u;
  return kis((t - a) / (b - a));
};

export const vurdu = (x, y) => {
  const s = [3, 2, 1, 0].find((i) =>
    DEGISIM[i].alan.some(([a, b, c, d]) => x >= a && x <= c && y >= b && y <= d),
  );
  return s ?? -1;
};

const yk = (c, x, y, w, h, r, f) => {
  c.fillStyle = f;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
};

function duragan(c) {
  // değişmeyenler
  c.fillStyle = '#e9dcc3';
  c.fillRect(-900, -700, 3000, 1210);
  c.fillStyle = '#dccba9';
  c.fillRect(-900, 372, 3000, 138);
  c.fillStyle = '#c9b48c';
  c.fillRect(-900, 366, 3000, 7);
  for (let x = -880; x < 2100; x += 92) {
    c.fillRect(x, 380, 3, 118);
  }
  c.fillStyle = '#f4ecdb';
  c.fillRect(-900, 498, 3000, 14);

  c.fillStyle = '#a5713f';
  c.fillRect(-900, 512, 3000, 900);
  c.strokeStyle = '#8b5b30';
  c.lineWidth = 2.5;
  for (const y of [546, 588, 640, 706, 790, 890]) {
    c.beginPath();
    c.moveTo(-900, y);
    c.lineTo(2100, y);
    c.stroke();
  }

  for (let i = 0; i < 60; i++) {
    const s = i % 6;
    const y = [512, 546, 588, 640, 706, 790][s];
    const e = [546, 588, 640, 706, 790, 890][s];
    const x = -850 + i * 49 + s * 60;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x, e);
    c.stroke();
  }

  // pencere: Boğaz, tepe, vapur
  yk(c, 76, 66, 260, 306, 4, '#fbf7ee');
  c.save();
  c.beginPath();
  c.rect(92, 82, 228, 274);
  c.clip();
  const g = c.createLinearGradient(0, 82, 0, 260);
  g.addColorStop(0, '#8cc3e0');
  g.addColorStop(1, '#dfeee9');
  c.fillStyle = g;
  c.fillRect(92, 82, 228, 190);
  c.fillStyle = '#6f9a7c';
  c.beginPath();
  c.moveTo(80, 262);
  c.bezierCurveTo(120, 206, 170, 222, 210, 238);
  c.bezierCurveTo(250, 214, 300, 216, 340, 250);
  c.lineTo(340, 270);
  c.lineTo(80, 270);
  c.fill();
  c.fillStyle = '#e9e3d5';

  for (const [x, y, w, h] of [
    [112, 238, 16, 20],
    [132, 231, 14, 27],
    [150, 240, 18, 18],
    [226, 236, 14, 22],
    [244, 229, 16, 30],
    [270, 238, 20, 22],
  ]) {
    c.fillRect(x, y, w, h);
  }

  c.fillStyle = '#c2573d';
  for (const [x, y, w] of [
    [110, 234, 20],
    [130, 227, 18],
    [224, 232, 18],
    [242, 225, 20],
  ]) {
    c.fillRect(x, y, w, 5);
  }
  c.fillStyle = '#2f7595';
  c.fillRect(92, 258, 228, 110);
  c.fillStyle = '#5b9bb5';
  for (const [x, y, w] of [
    [104, 280, 40],
    [180, 292, 60],
    [250, 276, 44],
    [120, 318, 70],
    [232, 330, 66],
  ]) {
    c.fillRect(x, y, w, 3);
  }
  c.fillStyle = '#fff';
  c.fillRect(168, 290, 66, 9);
  c.fillRect(182, 281, 36, 9);
  c.fillStyle = '#1f2a33';
  c.beginPath();
  c.moveTo(160, 299);
  c.lineTo(242, 299);
  c.lineTo(234, 309);
  c.lineTo(168, 309);
  c.fill();
  c.fillStyle = '#e0a021';
  c.fillRect(196, 268, 10, 13);
  c.restore();
  c.fillStyle = '#fbf7ee';
  c.fillRect(200, 82, 12, 274);
  c.fillRect(92, 170, 228, 9);
  yk(c, 62, 366, 288, 15, 3, '#f1e9d8');

  c.fillStyle = '#c96f4a';
  c.beginPath();
  c.moveTo(256, 366);
  c.lineTo(300, 366);
  c.lineTo(294, 330);
  c.lineTo(262, 330);
  c.fill();
  c.strokeStyle = '#3f7247';
  c.lineWidth = 6;

  for (const [x, y] of [
    [250, 280],
    [268, 262],
    [290, 268],
    [308, 288],
  ]) {
    c.beginPath();
    c.moveTo(278, 332);
    c.quadraticCurveTo(278, 300, x, y);
    c.stroke();
    c.fillStyle = '#d2335a';
    daire(c, x, y, 11);
    c.fill();
  }

  // tablolar
  for (const [x, y, w, h, r] of [
    [430, 92, 150, 196, 0],
    [606, 92, 210, 92, 1],
    [606, 206, 96, 82, 2],
    [720, 206, 96, 82, 3],
  ]) {
    c.fillStyle = '#4a3423';
    c.fillRect(x, y, w, h);
    c.fillStyle = '#f7f1e3';
    c.fillRect(x + 8, y + 8, w - 16, h - 16);
    c.save();
    c.beginPath();
    c.rect(x + 18, y + 18, w - 36, h - 36);
    c.clip();

    if (r === 0) {
      c.fillStyle = '#d9a441';
      c.fillRect(x, y, w, h);
      c.fillStyle = '#233f5c';
      c.beginPath();
      c.ellipse(x + 75, y + 150, 30, 40, 0, 0, TAU);
      c.fill();
      c.strokeStyle = '#2e5a3c';
      c.lineWidth = 5;
      for (const q of [-36, -14, 12, 34]) {
        c.beginPath();
        c.moveTo(x + 75, y + 116);
        c.lineTo(x + 75 + q, y + 56);
        c.stroke();
        c.fillStyle = '#c23b2e';
        daire(c, x + 75 + q, y + 52, 13);
        c.fill();
      }
    }

    if (r === 1) {
      c.fillStyle = '#b9d3d8';
      c.fillRect(x, y, w, h);
      c.fillStyle = '#56788a';
      c.beginPath();
      c.moveTo(x, y + 92);
      c.lineTo(x + 70, y + 32);
      c.lineTo(x + 116, y + 66);
      c.lineTo(x + 150, y + 42);
      c.lineTo(x + 220, y + 92);
      c.fill();
    }

    if (r === 2) {
      c.fillStyle = '#e7c8b2';
      c.fillRect(x, y, w, h);
      c.fillStyle = '#7a3b2a';
      daire(c, x + 48, y + 44, 17);
      c.fill();
    }
    if (r === 3) {
      c.fillStyle = '#2f4b45';
      c.fillRect(x, y, w, h);
      c.fillStyle = '#e9d9a8';
      daire(c, x + 60, y + 34, 9);
      c.fill();
    }
    c.restore();
  }

  // kitaplık
  yk(c, 1098, 110, 220, 420, 3, '#6d4526');

  for (let s = 0; s < 4; s++) {
    c.fillStyle = '#4f3019';
    c.fillRect(1110, 124 + s * 102, 196, 88);
    let x = 1116;
    const R = ['#a53c2f', '#e0b04a', '#2f5d6b', '#efe6d2', '#5c7a45', '#c9743f', '#38415f'];
    for (let i = 0; i < 9; i++) {
      const w = 12 + ((i * 7 + s * 5) % 9);
      const h = 56 + ((i * 13 + s * 11) % 24);
      c.fillStyle = R[(i * 3 + s * 2) % 7];
      c.fillRect(x, 212 + s * 102 - h, w, h);
      x += w + 2;
      if (x > 1290) break;
    }
  }
}

function kedi(c, a) {
  if (a <= 0) return;
  c.save();
  c.globalAlpha = a;
  c.fillStyle = '#3b2a1c44';
  c.beginPath();
  c.ellipse(172, 596, 84, 9, 0, 0, TAU);
  c.fill();
  c.fillStyle = '#2d2a2b';
  c.beginPath();
  c.moveTo(118, 596);
  c.bezierCurveTo(108, 540, 150, 512, 196, 526);
  c.bezierCurveTo(238, 536, 246, 576, 238, 596);
  c.closePath();
  c.fill();
  daire(c, 128, 530, 29);
  c.fill();
  c.beginPath();
  c.moveTo(103, 520);
  c.lineTo(103, 484);
  c.lineTo(126, 503);
  c.moveTo(130, 503);
  c.lineTo(154, 484);
  c.lineTo(154, 520);
  c.fill();
  c.strokeStyle = '#2d2a2b';
  c.lineWidth = 13;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(232, 588);
  c.bezierCurveTo(262, 590, 262, 552, 246, 540);
  c.stroke();
  c.fillStyle = '#e8c33c';
  for (const x of [117, 139]) {
    c.beginPath();
    c.ellipse(x, 527, 6, 7, 0, 0, TAU);
    c.fill();
  }
  c.fillStyle = '#111';
  for (const x of [117, 139]) {
    c.beginPath();
    c.ellipse(x, 527, 2, 6, 0, 0, TAU);
    c.fill();
  }
  c.fillStyle = '#d98d86';
  c.beginPath();
  c.moveTo(124, 538);
  c.lineTo(132, 538);
  c.lineTo(128, 543);
  c.fill();
  c.restore();
}

function lamba(c, a) {
  if (a <= 0) return;
  c.save();
  c.globalAlpha = a;
  c.fillStyle = '#3b2a1c44';
  c.beginPath();
  c.ellipse(1005, 556, 56, 8, 0, 0, TAU);
  c.fill();
  yk(c, 968, 544, 74, 10, 4, '#2f2a26');
  c.fillStyle = '#2f2a26';
  c.fillRect(1001, 268, 8, 280);
  c.fillStyle = '#e8963a';
  c.beginPath();
  c.moveTo(962, 178);
  c.lineTo(1048, 178);
  c.lineTo(1078, 282);
  c.lineTo(932, 282);
  c.fill();
  c.fillStyle = '#ffc56b';
  c.fillRect(933, 274, 144, 8);
  c.restore();
}

export function degisen(c, t) {
  const h = pay(0, t);
  const k = pay(1, t); // halı ve koltuk

  const r1 = ara('#a8322b', '#24507a', h);
  const r2 = ara('#e5b04d', '#d9dfe0', h);
  const r3 = ara('#6e1c1c', '#132f4d', h);
  const e = (m) => {
    c.beginPath();
    c.moveTo(270 + m * 1.2, 566 + m * 0.35);
    c.lineTo(930 - m * 1.2, 566 + m * 0.35);
    c.lineTo(1010 - m * 1.6, 690 - m * 0.42);
    c.lineTo(190 + m * 1.6, 690 - m * 0.42);
    c.closePath();
  };
  c.fillStyle = r3;
  e(0);
  c.fill();
  c.fillStyle = r2;
  e(14);
  c.fill();
  c.fillStyle = r1;
  e(24);
  c.fill();
  c.fillStyle = r2;
  for (let i = 0; i < 5; i++) {
    const x = 380 + i * 110;
    c.beginPath();
    c.moveTo(x, 596);
    c.lineTo(x + 38, 626);
    c.lineTo(x, 660);
    c.lineTo(x - 38, 626);
    c.fill();
  }
  c.fillStyle = r3;
  for (let i = 0; i < 5; i++) {
    const x = 380 + i * 110;
    c.beginPath();
    c.moveTo(x, 610);
    c.lineTo(x + 19, 626);
    c.lineTo(x, 644);
    c.lineTo(x - 19, 626);
    c.fill();
  }

  const a = ara('#4f7f6d', '#8d4f73', k);
  const b = ara('#3d6656', '#6f3b59', k);
  const d = ara('#639a85', '#a9668d', k);
  c.fillStyle = '#3b2a1c44';
  c.beginPath();
  c.ellipse(580, 582, 262, 13, 0, 0, TAU);
  c.fill();
  c.fillStyle = '#4a3423';
  for (const x of [360, 790]) {
    c.fillRect(x, 548, 14, 34);
  }
  yk(c, 366, 348, 428, 150, 26, a);
  yk(c, 334, 414, 74, 140, 24, b);
  yk(c, 752, 414, 74, 140, 24, b);
  yk(c, 396, 462, 368, 92, 12, b);
  yk(c, 402, 448, 174, 60, 14, d);
  yk(c, 584, 448, 174, 60, 14, d);
  c.save();
  c.translate(452, 420);
  c.rotate(-0.16);
  yk(c, -38, -38, 78, 76, 12, '#e2b451');
  c.restore();
  c.save();
  c.translate(708, 424);
  c.rotate(0.14);
  yk(c, -36, -36, 74, 74, 12, '#efe6d2');
  c.restore();
  // sehpa ve çay
}

function on(c) {
  yk(c, 548, 604, 164, 13, 6, '#6d4526');
  c.fillStyle = '#54341c';
  c.fillRect(562, 616, 9, 50);
  c.fillRect(689, 616, 9, 50);
  c.fillStyle = '#fbf7ee';
  c.beginPath();
  c.ellipse(610, 602, 22, 5, 0, 0, TAU);
  c.fill();
  c.fillStyle = '#b5381d';
  c.beginPath();
  c.moveTo(600, 570);
  c.bezierCurveTo(604, 584, 596, 590, 602, 600);
  c.lineTo(618, 600);
  c.bezierCurveTo(624, 590, 616, 584, 620, 570);
  c.fill();
  c.fillStyle = '#ffffff88';
  c.fillRect(599, 566, 22, 5);
}

export function odaCiz(c, t) {
  degisen(c, t);
  lamba(c, 1 - pay(2, t));
  kedi(c, pay(3, t));
  on(c);
}

const olc = (k) => {
  const o =
    k.w / k.h > 1.35 ? Math.min(Math.max(k.w / 1300, k.h / 760), k.h / 640) : Math.min(k.w / 1034, k.h / 640);
  return { o, x: k.w / 2 - (k.w / k.h > 1.35 ? 640 : 580) * o, y: k.h / 2 - 372 * o };
};

export default {
  id: 'oda',
  ad: 'Oda',
  zemin: '#e9dcc3',
  canli: (k) => k.adim === 1,
  kur(k) {
    k.veri = { t: 0, bul: new Set(), iz: [] };
  },

  boyut(k) {
    const v = k.veri;
    const a = tuvalYap(k.w * k.d, k.h * k.d);
    const x = a.getContext('2d');
    v.m = olc(k);
    x.scale(k.d, k.d);
    x.translate(v.m.x, v.m.y);
    x.scale(v.m.o, v.m.o);
    duragan(x);
    v.arka = a;
  },

  ciz(k) {
    const { c, w, h, veri: v } = k;
    if (k.adim === 1) {
      v.t = kis(k.ta / SURE);
    }
    c.drawImage(v.arka, 0, 0, w, h);
    c.save();
    c.translate(v.m.x, v.m.y);
    c.scale(v.m.o, v.m.o);
    odaCiz(c, v.t);
    c.restore();

    for (const [x, y, i] of v.iz) {
      c.lineWidth = 5;
      c.strokeStyle = '#f3f1ea';
      daire(c, x, y, 19);
      c.stroke();
      c.lineWidth = 3;
      c.strokeStyle = '#1c1a17';
      daire(c, x, y, 22);
      c.stroke();
      if (i >= 0 || k.adim > 1) {
        c.fillStyle = i >= 0 ? '#1c1a17' : 'transparent';
        daire(c, x, y, 7);
        c.fill();
      }
    }

    if (k.adim === 1) {
      c.fillStyle = '#1c1a17';
      c.fillRect(0, h - 5, w * v.t, 5);
    }
  },

  bas(k, x, y) {
    const v = k.veri;
    if (k.adim !== 1) return;
    const X = (x - v.m.x) / v.m.o;
    const Y = (y - v.m.y) / v.m.o;
    const i = vurdu(X, Y);
    if (i >= 0 && pay(i, v.t) > 0) {
      v.bul.add(i);
    }
    v.iz.push([x, y, i >= 0 && pay(i, v.t) > 0 ? i : -1]);
    k.yaz(`Bulduğun: ${v.bul.size}. Değişen dört şey var.`);
    if (v.bul.size === 4) {
      k.ileri();
    }
  },

  adimlar: [
    { y: `Bu odada ${SURE} saniye içinde dört şey değişecek. Gördüğün anda üstüne dokun.`, d: [['Başlat']] },
    {
      y: 'Değişen dört şey var.',
      ilk: (k) => {
        k.veri.t = 0;
        k.veri.bul.clear();
        k.veri.iz = [];
      },
      oto: SURE,
      d: [],
    },
    {
      y: (k) => {
        const n = k.veri.bul.size;
        const e = DEGISIM.filter((_, i) => !k.veri.bul.has(i)).map((q) => q.ad);
        return `${n === 4 ? 'Dördünü de buldun, gözünden bir şey kaçmıyor.' : `${n ? `${n} tanesini buldun.` : 'Hiçbirini bulamadın.'} Kaçan: ${e.join(', ')}.`} Çubuğu hızla kaydır.<small>Ani değişim gözü kendine çeker, yavaş değişim çekmez. Odanın tamamını gördüğünü sanıyordun, oysa yalnız baktığın yeri görüyordun.</small>`;
      },
      ilk: (k) => {
        k.veri.t = 1;
        k.veri.iz = [];
      },
      d: (k) => [
        {
          surgu: ['Baş', 'Son'],
          deger: 1,
          fn: (x) => {
            k.veri.t = x;
            k.ciz();
          },
        },
        ['Devam'],
      ],
    },
  ],
};
