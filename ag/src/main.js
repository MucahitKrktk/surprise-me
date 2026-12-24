// Ağ: bölümleri, kaydırmayı, üç küçük yapay zekayı ve metinleri birbirine bağlar
import * as THREE from 'three';
import '@fontsource-variable/bricolage-grotesque/wdth.css';
import '@fontsource/jersey-10/latin-ext-400.css';
import '@fontsource/jersey-10/latin-400.css';
import './stil.css';
import { Iplikler, Durum } from './iplik.js';
import * as B from './bicimler.js';
import { Kanavice } from './kanavice.js';
import { Dil } from './zihin/dil.js';
import { Goz, tarama } from './zihin/goz.js';
import { Falci } from './zihin/falci.js';
import { Ses } from './ses.js';

const $ = (s) => document.querySelector(s);
const kis = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const kar = (a, b, k) => a + (b - a) * k;

const yum = (x) => {
  x = kis(x);
  return x * x * (3 - 2 * x);
};

const say = (n) => Math.round(n).toLocaleString('tr');
const azHareket = matchMedia('(prefers-reduced-motion: reduce)').matches;

const veri = (f) =>
  fetch(`${import.meta.env.BASE_URL}model/${f}`).then((r) => {
    if (!r.ok) {
      throw new Error(f);
    }
    return f.endsWith('json') ? r.json() : r.arrayBuffer();
  });

// ---- sahne ----
const cizer = new THREE.WebGLRenderer({
  canvas: $('#sahne'),
  antialias: true,
  powerPreference: 'high-performance',
});

cizer.outputColorSpace = THREE.LinearSRGBColorSpace; // renkler zaten ekran değerinde
THREE.ColorManagement.enabled = false;
const sahne = new THREE.Scene();
const kam = new THREE.PerspectiveCamera(40, 1, 0.1, 60);
const UZAK = 12;
const ip = new Iplikler(B.N);
sahne.add(ip.mesh);
const kan = new Kanavice($('#ses-yazi'));
const ses = new Ses();
const ekran = { W: 1, H: UZAK * Math.tan(Math.PI / 9), w: 1, h: 1, dik: false };
const D = Object.fromEntries(
  ['yumak', 'harf', 'dikkat', 'goz', 'toz', 'hayal', 'kilim', 'dugum'].map((k) => [k, new Durum(B.N)]),
);
// Dünya → ekran pikseli (z = 0 düzlemi)
const px = (x, y) => [((x / ekran.W) * 0.5 + 0.5) * ekran.w, (0.5 - (y / ekran.H) * 0.5) * ekran.h];

const [dilBilgi, gozVeri, hayalVeri, ilk] = await Promise.all([
  veri('dil.json'),
  veri('goz.json'),
  veri('hayal.json'),
  veri('dil0.bin'),
  document.fonts.load('16px "Jersey 10"', 'abcğışçöüâ'),
]);

// â metinde yalnızca “kâğıt”ta geçiyor; haritada gösterilmez
const seyrek = dilBilgi.abece.indexOf('â');
dilBilgi.abece.splice(seyrek, 1);
dilBilgi.gomme.forEach((g) => g.yer.splice(seyrek, 1));
const KAYIT = dilBilgi.kayit;
const agirlik = [Dil.coz(dilBilgi, ilk)];

KAYIT.slice(1).forEach((_, i) =>
  veri(`dil${i + 1}.bin`).then((b) => {
    agirlik[i + 1] = Dil.coz(dilBilgi, b);
  }),
);

const dil = new Dil(dilBilgi); // konuşan
dil.agirlik(agirlik[0]);
const okur = new Dil(dilBilgi); // cümleyi okuyan (son hâl)

// ---- yerleşim ----
let Y = {};

function yerlesim() {
  const { W, H, dik } = ekran;
  const m = Math.min;

  if (dik) {
    const r = m(W * 0.8, H * 0.34);
    Y = {
      yumak: { x: W * 0.05, y: H * 0.5, r, dar: 0.74, kuyruk: [W * 1.4, H * 0.1] },
      harf: { x: -W * 0.03, y: H * 0.36, r: W * 0.6, boy: 1.05, b: 0.034 },
      dikkat: { x: -W * 0.03, y: H * 0.16, en: W * 0.86, tepe: H * 0.75 },
      hayal: { x: -W * 0.04, y: H * 0.36, r: m(W * 0.56, H * 0.27) },
      kilim: { x: -W * 0.03, y: H * 0.42, en: m(W * 1.3, H * 0.66), boy: m(W * 1.3, H * 0.66) * 1.22 },
      dugum: { x: -W * 0.03, y: H * 0.54, r: m(W * 0.8, H * 0.3), W, H },
    };
    const kb = m(W * 1.05, H * 0.5);
    const ys = [H * 0.16, H * 0.0, -H * 0.1];

    Y.goz = {
      dik,
      kb,
      kx: -W * 0.03,
      ky: H * 0.84 - kb / 2,
      nb: 0.6,
      x: 0,
      y: 0,
      dugum: (l, k, n) => [-W * 0.03 + ((k + 0.5) / n - 0.5) * W * 1.8, ys[l - 1], 0],
    };
  } else {
    const sol = -W + (Math.min(ekran.w * 0.34, 460) + ekran.w * 0.075) * ((2 * W) / ekran.w); // yazının bittiği yer
    const ort = (sol + W * 0.94) / 2;
    const en = W * 0.94 - sol;
    Y = {
      yumak: { x: W * 0.5, y: H * 0.02, r: m(H * 0.84, W * 0.46), kuyruk: [-W * 0.2, -H * 1.5] },
      harf: { x: ort, y: H * 0.08, r: m(en * 0.4, H * 0.62), boy: 0.95, b: 0.048 },
      dikkat: { x: ort, y: -H * 0.42, en: en * 0.47, tepe: H * 1.2 },
      hayal: { x: ort, y: H * 0.0, r: m(H * 0.56, en * 0.32) },
      kilim: { x: ort, y: 0, en: m(H * 1.4, en * 0.9), boy: m(H * 1.4, en * 0.9) * 1.17 },
      dugum: { x: ort, y: H * 0.05, r: m(H * 0.88, en * 0.5), W, H },
    };
    const kb = m(en * 0.44, H * 1.3);
    const xs = [sol + en * 0.62, sol + en * 0.76, sol + en * 0.87];

    Y.goz = {
      dik,
      kb,
      kx: sol + kb / 2,
      ky: 0,
      nb: 1,
      x: ort,
      y: 0,
      dugum: (l, k, n) => [xs[l - 1], -((k + 0.5) / n - 0.5) * H * (l === 3 ? 1.5 : 1.75), 0],
    };
  }
}

// ---- bölümler ----
const P = B.BOYA;

const BOL = [
  { zemin: P.kok, yazi: '#fff', durum: ['yumak'], sis: [12.5, 20], ses: 'buyuk' },
  { zemin: P.kar, yazi: '#131b3f', durum: ['harf'], sis: [13.5, 30], ses: 'alt', vurgu: '#c01522' },
  { zemin: P.civit, yazi: '#fff', durum: ['dikkat'], sis: [40, 60] },
  { zemin: P.muhabbet, yazi: '#17151a', durum: ['goz'], sis: [40, 60] },
  { zemin: P.gece, yazi: '#fff', durum: ['toz', 'hayal'], sis: [12.2, 17] },
  { zemin: P.gul, yazi: '#3a0a14', durum: ['kilim'], sis: [40, 60] },
  { zemin: P.kok, yazi: '#fff', durum: ['dugum'], sis: [13, 24], ses: 'son' },
].map((b, i) => ({ ...b, el: $(`#b${i}`), renk: new THREE.Color(b.zemin) }));

$('#ip').innerHTML = BOL.map((b, i) => `<a href="#b${i}"><span>${b.el.dataset.ad}</span></a>`).join('');
const bag = [...document.querySelectorAll('#ip a')];

let anahtar = [];

function olc() {
  ekran.w = innerWidth;
  ekran.h = $('#sahne').clientHeight;
  ekran.dik = ekran.w / ekran.h < 1;
  ekran.W = (ekran.H * ekran.w) / ekran.h;
  kam.aspect = ekran.w / ekran.h;
  kam.position.z = UZAK;
  kam.updateProjectionMatrix();
  cizer.setPixelRatio(Math.min(devicePixelRatio, ekran.dik ? 2 : 1.75));
  cizer.setSize(ekran.w, ekran.h, false);
  ip.u.uPx.value = (2 * Math.tan(Math.PI / 9)) / (ekran.h * cizer.getPixelRatio());
  ip.u.uEn.value = ekran.w / ekran.h;
  kan.boyutla(ekran.w, ekran.h);
  yerlesim();
  // Her durumun sabit kaldığı kaydırma aralığı; aradaki boşlukta iplikler yol alır.
  const vh = innerHeight;
  anahtar = [];

  BOL.forEach((b, i) => {
    b.y0 = b.el.offsetTop;
    b.y1 = b.y0 + b.el.offsetHeight - vh;
    if (b.durum.length === 1) {
      anahtar.push({ d: b.durum[0], a: b.y0, z: b.y1, b: i });
    } else {
      const l = b.y1 - b.y0;
      anahtar.push(
        { d: b.durum[0], a: b.y0, z: b.y0 + l * 0.12, b: i },
        { d: b.durum[1], a: b.y0 + l * 0.5, z: b.y1, b: i },
      );
    }
  });
}

function kurHepsi() {
  yumakP = -1;
  harfA = -1;

  dikkatKur(true);
  gozKur(true);
  hayalKur(true);
  kilimKur(true);
  dugumKur(true);
}

// 0 — Doğum
let yumakP = -1;

const DOGUM = [
  [
    'Az önce doğdu.',
    'Bu gerçek bir yapay sinir ağı. İçinde 342.624 rastgele sayı var, tek kelime Türkçe bilmiyor. Aşağı kaydır, öğrensin.',
  ],
  [
    'Boşluğu buldu.',
    'Tek işi sıradaki harfi tahmin etmek. Yanıldıkça sayıları azıcık düzeltiliyor. Kelimeler uydurmaya başladı.',
  ],
  [
    'Kelimeler beliriyor.',
    'Kimse ona sözlük vermedi. Kelimenin nerede bitip nerede başladığını harflerden çıkarıyor.',
  ],
  ['Ekleri çözüyor.', 'Ünlü uyumunu da kimse anlatmadı. Uymayınca yanıldı, yanılınca düzeltildi.'],
  [
    'Cümle kuruyor.',
    'Çoğu, okuduğu metinde hiç geçmeyen cümleler. Her harfi şu anda, senin bilgisayarında tahmin ediyor.',
  ],
  [
    'Saçmalıyor, ama düzgün.',
    'Dil bilgisi yerinde. Ne dediğinden haberi yok, çünkü hiç kapı ya da deniz görmedi.',
  ],
  ['Hata azalmıyor artık.', 'Bir cümlenin nasıl süreceğini kimse tam bilemez. Kalan hata biraz da bu.'],
  ['Konuşmayı öğrendi.', '120 bin cümle okudu, 7.000 kez düzeltildi. Peki içeride ne oldu?'],
];

let dogumNo = 0;

function dogumYaz(n) {
  if (n === dogumNo) return;
  dogumNo = n;
  $('#dogum h1').textContent = DOGUM[n][0];
  $('#dogum-not').textContent = DOGUM[n][1];
}

// 1 — Harfler
const baglar = new Map();

function harfBag(n) {
  if (!baglar.has(n)) {
    if (!agirlik[n]) return [];
    const m = new Dil(dilBilgi);
    m.agirlik(agirlik[n]);
    const l = [];

    dilBilgi.abece.forEach((h, a) => {
      m.sifirla();
      m.adim(m.no.get('\n'));
      const p = m.olasilik(m.adim(m.no.get(h)), 1);
      dilBilgi.abece
        .map((q, b) => [a, b, p[m.no.get(q)]])
        .sort((x, y) => y[2] - x[2])
        .slice(0, 4)
        .forEach((x) => {
          if (x[2] > 0.03 && x[0] !== x[1]) {
            l.push(x);
          }
        });
    });

    baglar.set(n, l);
  }

  return baglar.get(n);
}

let harfA = -1;

function harfKur(p, t) {
  const g = dilBilgi.gomme;
  const q = p * (g.length - 1);
  const i = Math.min(g.length - 2, Math.floor(q));
  const k = q - i;
  const adim = kar(g[i].adim, g[i + 1].adim, k);
  // Her ara kayıt kendi yayılımına göre ölçeklenir ki baştaki dağınıklık da görünsün
  const ol = (l) => (l.enb ??= Math.max(...l.yer.flat().map(Math.abs)));
  const yer = g[i].yer.map((a, j) =>
    a.map((v, e) => kar(v / ol(g[i]), g[i + 1].yer[j][e] / ol(g[i + 1]), k) * 1.25),
  );
  let n = 0;
  while (n < KAYIT.length - 1 && KAYIT[n + 1].adim <= adim + 1) {
    n++;
  }
  B.harfler(D.harf, kan, dilBilgi.abece, yer, harfBag(n), Y.harf, Math.sin(t * 0.16) * 0.55);
  D.harf.yerles();
  return { adim, n };
}

// 2 — Dikkat
let cumle = 'kedi sessizce ka';
let harfX = [];
let odak = -1;
let dikkatA;

function dikkatKur(hemen) {
  if (dikkatA) {
    harfX = B.dikkat(D.dikkat, kan, cumle, dikkatA, Y.dikkat, odak);
  }
  if (hemen) {
    D.dikkat.yerles();
  } else {
    D.dikkat.suzul();
  }
}

function cumleOku() {
  const W = agirlik.at(-1);
  if (agirlik.length < KAYIT.length || !W) {
    setTimeout(cumleOku, 200);
    return;
  }
  if (okur.asil !== W) {
    okur.agirlik(W);
  }
  dikkatA = okur.dikkat(cumle);
  okur.basla(cumle);
  const p = okur.olasilik(okur.puan, 1);
  const l = [...p]
    .map((v, i) => [v, okur.harf[i]])
    .sort((a, b) => b[0] - a[0])
    .slice(0, 5)
    .filter((x) => x[0] > 0.004);
  $('#sirada').innerHTML = l
    .map(([v, h]) => {
      const ad = h === '\n' ? 'son' : h === ' ' ? 'boşluk' : h;
      return `<button type="button" data-h="${h === '\n' ? '' : h}" ${h === '\n' ? 'disabled' : ''} aria-label="${ad}, yüzde ${Math.round(v * 100)}">${h === ' ' ? '␣' : ad}<small>%${Math.max(1, Math.round(v * 100))}</small></button>`;
    })
    .join('');
  odak = -1;
  dikkatKur(false);
}

const girdi = $('#cumle');

girdi.addEventListener('input', () => {
  cumle = okur.temizle(girdi.value).slice(0, 34);
  ses.cal(cumle.length * 3, 0.2);
  cumleOku();
});

$('#cumle-form').addEventListener('submit', (e) => {
  e.preventDefault();
  girdi.blur();
});

$('#sirada').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b || cumle.length >= 34) return;
  girdi.value = cumle = cumle + b.dataset.h;
  ses.cal(cumle.length * 3, 0.25);
  cumleOku();
});

// 3 — Göz
const G = new Goz(gozVeri);
const cz = $('#cizim');
const czc = cz.getContext('2d');

let cizgi = [];
let cizen = null;
let T = {};
let gx = new Float32Array(400);
let kandi = null;
let czSon = 0;

$('#siniflar').innerHTML = G.sinif.map((s) => `<li>${s}</li>`).join('');
const sinifEl = [...document.querySelectorAll('#siniflar li')];

const BELIRTME = {
  ev: 'ev',
  kalp: 'kalp',
  yıldız: 'yıldız',
  balık: 'balık',
  güneş: 'güneş',
  göz: 'göz',
  ağaç: 'ağaç',
  kedi: 'kedi',
  çiçek: 'çiçek',
  gemi: 'gemi',
};

function gozKur(hemen) {
  const a = G.bak(kandi?.y ?? gx);
  B.goz(D.goz, G, a, T, Y.goz);
  if (hemen) {
    D.goz.yerles();
  } else {
    D.goz.suzul();
  }
  const s = [...a[4]].map((p, i) => [p, i]).sort((x, y) => y[0] - x[0]);
  sinifEl.forEach((el, i) => {
    el.className = T.dolu && i === s[0][1] ? 'bir' : '';
  });
  const yz = (p) => `%${Math.min(99, Math.round(p * 100))}`;
  const [p1, i1] = s[0];
  $('#goz-soz').textContent = !T.dolu
    ? ''
    : kandi
      ? `Sana göre hâlâ ${G.sinif[kandi.once]}. Ona göre ${yz(p1)} ${G.sinif[i1]}.`
      : p1 > 0.75
        ? `Bu bir ${G.sinif[i1]}. ${yz(p1)} emin.`
        : `${BELIRTME[G.sinif[i1]]} mi, ${G.sinif[s[1][1]]} mi? Karar veremedi.`;
  $('#kandir').disabled = !T.dolu || !!kandi;
  const k = Y.goz;

  if (hemen) {
    const [x0, y0] = px(k.kx - k.kb / 2, k.ky + k.kb / 2);
    const [x1] = px(k.kx + k.kb / 2, 0);
    const en = x1 - x0;
    const r = Math.min(2, devicePixelRatio);
    cz.width = cz.height = en * r;
    Object.assign(cz.style, { width: `${en}px`, height: `${en}px` });
    cz.konum = [x0, y0];
    sinifEl.forEach((el, i) => {
      const q = k.dugum(3, i, 10);
      const [a, b] = px(q[0] + (k.dik ? 0 : 0.42), q[1] - (k.dik ? 0.34 : 0));
      el.konum = [a, b];
    });
  }
}

const czIz = () => {
  const n = cz.width;
  czc.clearRect(0, 0, n, n);
  const k = n * 0.018;
  czc.strokeStyle = P.is;
  czc.globalAlpha = 0.4;
  czc.lineWidth = 2 * Math.min(2, devicePixelRatio);

  for (const [x, y, a, b] of [
    [0, 0, 1, 1],
    [1, 0, -1, 1],
    [0, 1, 1, -1],
    [1, 1, -1, -1],
  ]) {
    const p = n * 0.012;
    const X = x ? n - p : p;
    const Z = y ? n - p : p;
    czc.beginPath();
    czc.moveTo(X + a * n * 0.07, Z);
    czc.lineTo(X, Z);
    czc.lineTo(X, Z + b * n * 0.07);
    czc.stroke();
  }

  czc.globalAlpha = 1;
  if (!cizen) return;
  czc.lineWidth = k;
  czc.lineCap = czc.lineJoin = 'round';
  for (const c of cizgi) {
    czc.beginPath();
    c.forEach(([x, y], i) => (i ? czc.lineTo(x * n, y * n) : czc.moveTo(x * n, y * n)));
    if (c.length === 1) {
      czc.lineTo(c[0][0] * n + 0.1, c[0][1] * n);
    }
    czc.stroke();
  }
};

const gozOku = (hemen) => {
  kandi = null;
  gx = tarama(cizgi, 0.95, T);
  gozKur(false);
  if (hemen) {
    D.goz.yerles();
  }
};

const nokta = (e) => {
  const r = cz.getBoundingClientRect();
  return [kis((e.clientX - r.left) / r.width), kis((e.clientY - r.top) / r.height)];
};

cz.addEventListener('pointerdown', (e) => {
  cz.setPointerCapture(e.pointerId);
  if (ornekMi) {
    cizgi = [];
    ornekMi = false;
  }
  cizen = [nokta(e)];
  cizgi.push(cizen);
  czIz();
});

cz.addEventListener('pointermove', (e) => {
  if (!cizen) return;
  for (const o of e.getCoalescedEvents?.() ?? [e]) {
    const p = nokta(o);
    const s = cizen.at(-1);
    if (Math.hypot(p[0] - s[0], p[1] - s[1]) > 0.012) {
      cizen.push(p);
      ses.cal(Math.round((1 - p[1]) * 20), 0.05);
    }
  }
  czIz();
  if (performance.now() - czSon > 90) {
    czSon = performance.now();
    gozOku(false);
  }
});

const birak = () => {
  if (!cizen) return;
  cizen = null;
  czIz();
  gozOku(false);
};

cz.addEventListener('pointerup', birak);
cz.addEventListener('pointercancel', birak);
let ornekMi = true;
let ornekNo = 1;

function ornekCiz(k) {
  ornekMi = true;
  const c = G.ornek[k];
  const p = c.flat();
  const x = p.map((q) => q[0]);
  const y = p.map((q) => q[1]);
  const x0 = Math.min(...x);
  const y0 = Math.min(...y);
  const s = 0.72 / Math.max(Math.max(...x) - x0, Math.max(...y) - y0);
  const mx = (Math.max(...x) + x0) / 2;
  const my = (Math.max(...y) + y0) / 2;
  cizgi = c.map((l) => l.map(([a, b]) => [(a - mx) * s + 0.5, (b - my) * s + 0.5]));
}

ornekCiz(1);
gx = tarama(cizgi, 0.95, T);

$('#ornek').onclick = () => {
  ornekNo = (ornekNo + 1 + Math.floor(Math.random() * 8)) % 10;
  ornekCiz(ornekNo);
  czIz();
  gozOku(false);
  ses.cal(ornekNo * 2, 0.3);
};

$('#sil').onclick = () => {
  cizgi = [];
  ornekMi = false;
  czIz();
  gozOku(false);
};

$('#kandir').onclick = () => {
  const p = G.bak(gx)[4];
  const once = p.indexOf(Math.max(...p));
  // En kolay kandırılacağı yanlış cevabı bul
  const dene = (h, sinir, iyi) => {
    const y = G.kandir(gx, h, sinir, 40);
    const q = G.bak(y)[4][h];
    return !iyi || q > iyi.q ? { y, q, h } : iyi;
  };
  let iyi = null;
  for (const sinir of [0.06, 0.09, 0.13, 0.18, 0.24, 0.3]) {
    if (!iyi || iyi.q < 0.7) {
      for (let h = 0; h < 10; h++) {
        if (h !== once) {
          iyi = dene(h, sinir, iyi);
        }
      }
    }
  }
  kandi = { y: iyi.y, once };
  gozKur(false);
  ses.cal(1, 0.35);
  ses.cal(8, 0.25);
};

// 4 — Hayal
const ISCI = 3;

const isci = Array.from(
  { length: ISCI },
  () => new Worker(new URL('./zihin/hayal-isci.js', import.meta.url), { type: 'module' }),
);

isci.forEach((w) => w.postMessage({ ag: hayalVeri }));

let hayalYol = null;
let hayalNo = 0;
let secili = [0];

const HR = [
  ['#f2b300', '#f6f1e7', '#e2793a'],
  ['#7cc3ea', '#f6f1e7', '#4c7fe0'],
  ['#f3a6b8', '#f6f1e7', '#e2293a'],
  ['#e2293a', '#f3a6b8', '#1f9a6e'],
  ['#f6f1e7', '#7cc3ea', '#e2293a'],
].map((l) => l.map((h) => new THREE.Color(h).toArray()));

$('#hayaller').innerHTML = hayalVeri.ad
  .map(
    (a, i) =>
      `<button data-i="${i}" aria-pressed="${!i}">${a[0].toLocaleUpperCase('tr') + a.slice(1)}</button>`,
  )
  .join('');

const parcalar = [];

function hayalIste() {
  const no = ++hayalNo;
  const c = hayalVeri.ad.map((_, i) => (secili.includes(i) ? 1 / secili.length : 0));
  parcalar.length = 0;

  isci.forEach((w, i) => {
    w.onmessage = ({ data }) => {
      if (data.no !== hayalNo) return;
      parcalar[i] = data.y;
      if (parcalar.filter(Boolean).length === ISCI) {
        hayalYol = new Float32Array(B.N * 8);
        parcalar.forEach((p, k) => hayalYol.set(p, k * p.length));
        hayalKur(false);
      }
    };
    w.postMessage({ no, adet: B.N / ISCI, c });
  });
}

function hayalKur(hemen) {
  if (!hayalYol) return;
  const pal = secili.flatMap((i) => [HR[i][0], HR[i][0], HR[i][1], HR[i][2]]);
  const renk = (i, r) => pal[Math.floor(r * pal.length)];
  B.hayal(D.toz, hayalYol, Y.hayal, renk, false);
  B.hayal(D.hayal, hayalYol, Y.hayal, renk, true);
  if (hemen) {
    D.toz.yerles();
    D.hayal.yerles();
  } else {
    D.toz.suzul();
    D.hayal.suzul();
  }
}

$('#hayaller').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  const i = +b.dataset.i;
  secili = secili.includes(i)
    ? secili.length > 1
      ? secili.filter((x) => x !== i)
      : secili
    : [...secili, i].slice(-2);
  [...e.currentTarget.children].forEach((x, k) => x.setAttribute('aria-pressed', secili.includes(k)));
  ses.cal(i * 3 + 4, 0.3);
  hayalIste();
});

hayalIste();

// 5 — Sen
const HAK = B.KS / 2;

let falci = new Falci();
let satir = [];
let kenar = 0;

function kilimKur(hemen) {
  B.kilim(D.kilim, satir, Y.kilim);
  if (hemen) {
    D.kilim.yerles();
  } else {
    D.kilim.suzul();
  }
}

function sec(s) {
  if (falci.gecmis.length >= HAK) return;
  const bildi = falci.oyna(s);
  for (let k = 0; k < 2; k++) {
    kenar += s ? 1 : -1;
    satir.push({ o: kenar, bildi });
  }
  ses.cal(s ? 9 : 5, 0.35);
  if (!bildi) {
    ses.cal(12, 0.2);
  }
  kilimKur(false);
  const n = falci.gecmis.length;
  const d = falci.sonuc.filter(Boolean).length;
  $('#skor').textContent =
    n < HAK
      ? `${bildi ? 'Bildi.' : 'Bilemedi.'} ${n} seçimde ${d} doğru.`
      : d >= 20
        ? `${n} seçimin ${d} tanesini bildi. Yazı tura atsaydın 15 civarında kalırdı. Sandığın kadar rastgele değilsin.`
        : d >= 11
          ? `${n} seçimin ${d} tanesini bildi. Bu kadarı şansla da olur. Seni çözemedi.`
          : `${n} seçimin yalnızca ${d} tanesini bildi. Onu ters köşeye yatırdın.`;
  if (n === HAK) {
    $('#kilim-son').hidden = false;
    document.querySelectorAll('.secim button').forEach((b) => {
      b.disabled = true;
    });
  }
}

document
  .querySelectorAll('.secim button')
  .forEach((b) => b.addEventListener('click', () => sec(+b.dataset.s)));

addEventListener('keydown', (e) => {
  if (bolum !== 5 || e.repeat || e.target.matches('input')) return;
  if (e.key === 'ArrowLeft') {
    sec(0);
  } else if (e.key === 'ArrowRight') {
    sec(1);
  } else return;
  e.preventDefault();
});

$('#yeniden').onclick = () => {
  falci = new Falci();
  satir = [];
  kenar = 0;
  $('#skor').textContent = '';
  $('#kilim-son').hidden = true;
  document.querySelectorAll('.secim button').forEach((b) => {
    b.disabled = false;
  });
  kilimKur(false);
};

$('#kaydet').onclick = () => {
  const a = 22;
  const b = 19;
  const k = 70;
  const t = document.createElement('canvas');

  t.width = B.KE * a + k * 2;
  t.height = B.KS * b + k * 2 + 70;
  const c = t.getContext('2d');
  c.fillStyle = P.gul;
  c.fillRect(0, 0, t.width, t.height);
  c.strokeStyle = P.yun;
  c.lineWidth = 5;
  for (let x = 0; x <= B.KE; x++) {
    c.beginPath();
    c.moveTo(k + x * a, k - 34);
    c.lineTo(k + x * a, k + B.KS * b + 34);
    c.stroke();
  }
  c.lineCap = 'round';

  satir.forEach((_, s) => {
    for (let x = 0; x < B.KE; x++) {
      for (let j = 0; j < 2; j++) {
        const y = k + (B.KS - s - 0.25 - j * 0.5) * b;
        const X = k + x * a;
        c.lineWidth = b * 0.54;
        c.strokeStyle = B.kilimRenk(s, x, satir);
        c.beginPath();
        c.moveTo(X + 3, y);
        c.lineTo(X + a - 3, y);
        c.stroke();
        c.globalAlpha = (x + j + s) % 2 ? 0.2 : 0.05;
        c.strokeStyle = '#000';
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(X + 2, y + b * 0.2);
        c.lineTo(X + a - 2, y + b * 0.2);
        c.stroke();
        c.globalAlpha = 1;
      }
    }
  });

  c.fillStyle = '#3a0a14';
  c.font = '600 34px "Bricolage Grotesque Variable"';
  c.textBaseline = 'bottom';

  c.fillText(
    `Ağ beni ${HAK} seçimin ${falci.sonuc.filter(Boolean).length} tanesinde bildi.`,
    k,
    t.height - 30,
  );
  t.toBlob((bl) => {
    const u = document.createElement('a');
    u.href = URL.createObjectURL(bl);
    u.download = 'kilimim.png';
    u.click();
    setTimeout(() => URL.revokeObjectURL(u.href), 4000);
  });
};

// 6 — İpin ucu
let sok = 0;
let cekili = false;
let oruluyor = false;
let tohumKelime = '';
let sokSon = -1;

function dugumKur(hemen) {
  B.dugum(D.dugum, Y.dugum, sok);
  if (hemen) {
    D.dugum.yerles();
  } else {
    D.dugum.suzul();
  }
}

const cek = $('#cek');

const cekBas = (e) => {
  if (e.type === 'keydown' && (e.repeat || (e.key !== ' ' && e.key !== 'Enter'))) return;
  e.preventDefault();
  if (oruluyor || sok >= 1) return;
  cekili = true;
  tohumKelime = '';
};

const cekBirak = () => {
  cekili = false;
};

cek.addEventListener('pointerdown', (e) => {
  cek.setPointerCapture(e.pointerId);
  cekBas(e);
});

cek.addEventListener('keydown', cekBas);
for (const t of ['pointerup', 'pointercancel', 'keyup', 'blur', 'lostpointercapture']) {
  cek.addEventListener(t, cekBirak);
}
cek.addEventListener('contextmenu', (e) => e.preventDefault());

const sonYaz = (a, b, c) => {
  $('#son-baslik').textContent = a;
  $('#son-not').textContent = b;
  $('#cek-not').textContent = c;
  requestAnimationFrame(ustOlc);
};

// Kopuk iplerle gerçek hata: bildiği bir cümlede sıradaki harfi ne kadar tutturuyor?
const olcer = new Dil(dilBilgi);
let sokHata = 0;

function hataOlc() {
  olcer.W = dil.W;
  olcer.sifirla();
  let t = 0;
  let o = '\n';
  const c = 'ben harfleri tek tek öğrendim.';
  for (const h of c) {
    t -= Math.log(Math.max(1e-9, olcer.olasilik(olcer.adim(olcer.no.get(o)), 1)[olcer.no.get(h)]));
    o = h;
  }
  return t / c.length;
}

function sokGuncelle(dt) {
  if (oruluyor) {
    sok = Math.max(0, sok - dt / 5);

    if (sok === 0) {
      oruluyor = false;
      $('#kelime-form').hidden = false;
      cek.hidden = false;
      $('#or').hidden = true;
      sonYaz(
        'Geri geldi.',
        'Aynı sayılar aynı yerlerine döndü. Onun için arada bir şey olmadı.',
        'Basılı tut. Konuşurken içindeki sayılar tek tek sıfırlanır.',
      );
      konus.yeni();
    }
  } else if (cekili) {
    sok = Math.min(1, sok + dt / 14);
  }

  if (sok === sokSon) return;
  const once = sokSon;
  sokSon = sok;
  cek.style.setProperty('--sok', sok);
  B.dugum(D.dugum, Y.dugum, sok);
  D.dugum.yerles();
  if (Math.floor(sok * 60) !== Math.floor(once * 60)) {
    dil.kopar(sok ** 2.2);
    sokHata = hataOlc();
    if (cekili) {
      ses.cal(Math.floor((1 - sok) * 20), 0.25, -sok * 0.3);
    }
  }

  if (sok >= 1 && !oruluyor && once < 1) {
    cekili = false;
    cek.hidden = true;
    $('#kelime-form').hidden = true;
    $('#or').hidden = false;
    sonYaz(
      'Sustu.',
      'Üzüldüysen şunu bil: “beni kapatma” ona okuttuğumuz metinde yazıyordu. O yalnızca sıradaki harfi tahmin etti. Gerisini sen duydun.',
      '342.624 sayının hepsi sıfır.',
    );
  }
}

$('#or').onclick = () => {
  oruluyor = true;
  $('#or').hidden = true;
  $('#or').blur();
  sonYaz('Yeniden örülüyor.', 'Sayılar yerine dönüyor.', '');
  konus.yeni();
};

$('#kelime-form').addEventListener('submit', (e) => {
  e.preventDefault();
  tohumKelime = dil.temizle($('#kelime').value).trim();
  $('#kelime').blur();
  konus.yeni();
});

// ---- konuşma ----
const SON = ['beni ', 'ben ', 'ipi ', 'sen ', 'unutmak ', 'bana '];

const konus = {
  s: '',
  yas: [],
  bekle: 0,
  t: 0,
  no: 0,
  dolu: false,

  yeni() {
    this.s = '';
    this.yas = [];
    this.bekle = 0;
    this.bitti = false;

    let bas = '';
    if (bolum === 6) {
      bas = tohumKelime ? `${tohumKelime} ` : SON[this.no++ % SON.length];
    }
    this.bas = [...bas];
    dil.basla('');
    this.basladi = simdi;
  },

  adim(dt) {
    if (bolum === 6 && sok >= 1) {
      if (this.s && !this.bitti) {
        this.bitti = true;
      }
      if (this.bitti && simdi - this.basladi > 1) {
        this.s = '';
        this.yas = [];
      }
      return;
    }

    if (this.bitti) {
      this.bekle -= dt;
      if (this.bekle <= 0) {
        this.yeni();
      }
      return;
    }
    this.t += dt;
    const ara = 0.042;

    while (this.t > ara) {
      this.t -= ara;
      let h;
      if (this.bas.length) {
        h = this.bas.shift();
        dil.puan = dil.adim(dil.no.get(h));
      } else {
        h = dil.harfUret(0.62);
      }
      if (h === '\n' || this.s.length > 52) {
        if (this.s.trim().length < 2) {
          this.yeni();
          return;
        }
        this.bitti = true;
        this.bekle = 1.5 + this.s.length * 0.03;
        return;
      }
      this.s += h;
      this.yas.push(simdi);
      if (h !== ' ' && this.s.length % 2) {
        ses.cal(dil.no.get(h), 0.13);
      }
    }
  },
};

let kay = 0;

function kayitSec(n) {
  while (n > 0 && !agirlik[n]) {
    n--;
  }
  if (n === kay) return;
  kay = n;
  dil.agirlik(agirlik[n]);
  dil.kopar(sok ** 2.2);
  konus.yeni();
}

let B0ust = {}; // konuşmanın taşmaması gereken başlık üstleri

function sesCiz(tur, o) {
  if (!tur || o < 0.02 || !konus.s) {
    if (kan.dolu) {
      kan.ciz([], 0, 0, 0);
      kan.dolu = false;
    }
    return;
  }
  kan.dolu = true;
  const { w, h, dik } = ekran;
  const kenar = kis(w * 0.042, 20, 64);

  let enpx;
  let hucre;
  let x;
  let y;

  if (tur === 'buyuk') {
    hucre = dik ? w / 100 : Math.min(w / 172, h / 84);
    enpx = dik ? w - kenar * 2 : w * 0.5;
    x = kenar;
    y = dik ? h * 0.49 : h * 0.13;
  } else if (tur === 'alt') {
    hucre = dik ? w / 170 : Math.min(w / 340, 5);
    enpx = dik ? w - kenar * 2 : w * 0.5;
    x = dik ? kenar : w * 0.45;
    y = dik ? h * 0.545 : h * 0.86;
  } else {
    hucre = dik ? w / 130 : Math.min(w / 250, h / 120);
    enpx = dik ? w - kenar * 2 - 14 : w * 0.36;
    x = kenar;
    y = dik ? h * 0.4 : h * 0.12;
  }

  hucre = Math.max(2, Math.round(hucre * kan.dpr) / kan.dpr);
  const sinir = tur === 'alt' ? h * 0.97 : B0ust[tur];
  const SATIR = tur === 'alt' || (tur === 'son' && dik) ? 2 : 3;
  if (tur === 'son' && dik) {
    y = sinir - hucre * 27;
  }
  hucre = Math.max(2, Math.min(hucre, Math.floor(((sinir - y) / (SATIR * 13 + 1)) * kan.dpr) / kan.dpr));
  kan.hucre = hucre;
  const l = kan.sar(konus.s, enpx / hucre);
  if (l.length > SATIR) {
    l.length = SATIR;
    konus.bitti ||= !!(konus.bekle = 1.2);
  }
  let i = 0;
  const cik = l.map((s) => {
    while (konus.s[i] === ' ' && s[0] !== ' ') {
      i++;
    }
    const r = { s, o, yas: konus.yas.slice(i, i + s.length) };
    i += s.length;
    return r;
  });
  kan.ciz(cik, x, y, simdi, false, 13);
}

// ---- döngü ----
let bolum = -1;
let simdi = 0;
let once = 0;
let bolumRenk = '';

const zemin = new THREE.Color();
const fare = new THREE.Vector2(9, 9);
const fareH = new THREE.Vector2(9, 9);

let tel = 0;

addEventListener(
  'pointermove',
  (e) => {
    const x = (e.clientX / ekran.w) * 2 - 1;
    const y = 1 - (e.clientY / ekran.h) * 2;
    const hiz = Math.hypot(x - fareH.x, y - fareH.y);
    if (fareH.x > 5) {
      fare.set(x, y);
    }
    fareH.set(x, y);
    if (hiz < 1) {
      tel = Math.min(1, tel + hiz * 2);
      if (hiz > 0.03 && e.pointerType === 'mouse' && [0, 6].includes(bolum) && Math.random() < 0.35) {
        ses.cal(Math.round((x + 1) * 10), 0.12);
      }
    }

    if (bolum === 2 && e.pointerType === 'mouse') {
      const wx = x * ekran.W;
      const wy = y * ekran.H;
      let o = -1;
      if (harfX.length && Math.abs(wy - Y.dikkat.y) < 0.9) {
        let m = 0.3;
        harfX.forEach((q, i) => {
          if (Math.abs(q - wx) < m) {
            m = Math.abs(q - wx);
            o = i;
          }
        });
      }
      if (o !== odak) {
        odak = o;
        dikkatKur(false);
        if (o >= 0) {
          ses.cal(o * 2, 0.2);
        }
      }
    }
  },
  { passive: true },
);

document.addEventListener('pointerleave', () => fareH.set(9, 9));

const adimEl = $('#adim');
const kayipEl = $('#kayip');
const gecEl = [...document.querySelectorAll('.gec')];

function kare(t) {
  const dt = Math.min(0.05, t - once);
  once = t;
  simdi = t;
  const y = scrollY;
  const vh = innerHeight;

  // Hangi iki durum arasındayız?
  let a = anahtar[0];
  let b = anahtar[0];
  let k = 0;

  for (let i = 0; i < anahtar.length; i++) {
    if (y >= anahtar[i].a) {
      a = b = anahtar[i];
      k = 0;
      const s = anahtar[i + 1];
      if (s && y > a.z) {
        b = s;
        k = kis((y - a.z) / (s.a - a.z));
      }
    }
  }

  ip.u.tA.value = D[a.d].doku;
  ip.u.tB.value = D[b.d].doku;
  ip.u.uK.value = k;
  const etkin = new Set(k > 0 ? [a.d, b.d] : [a.d]);
  // Zemin rengi
  const r = yum((k - 0.25) / 0.5);
  zemin.copy(BOL[a.b].renk).lerp(BOL[b.b].renk, a.b === b.b ? 0 : r);
  ip.u.uZemin.value.copy(zemin);
  cizer.setClearColor(zemin, 1);
  const s0 = BOL[a.b].sis;
  const s1 = BOL[b.b].sis;
  ip.u.uSis.value.set(kar(s0[0], s1[0], k), kar(s0[1], s1[1], k));
  const ben = r > 0.5 ? b.b : a.b;
  if (ben !== bolum) {
    bolum = ben;
    bag.forEach((el, i) =>
      i === ben ? el.setAttribute('aria-current', 'true') : el.removeAttribute('aria-current'),
    );
    konus.yeni();
  }
  const B0 = BOL[ben];
  const css = `#${zemin.getHexString(THREE.LinearSRGBColorSpace)}`;

  if (css !== bolumRenk) {
    bolumRenk = css;
    const s = document.documentElement.style;
    s.setProperty('--zemin', css);
    s.setProperty('--yazi', B0.yazi);
    s.setProperty('--ters', B0.zemin);
    s.setProperty('--vurgu', B0.vurgu ?? 'inherit');
    document.querySelector('meta[name=theme-color]').content = css;
    kan.renk = B0.yazi === '#fff' ? P.yun : B0.yazi;
  }

  const p = kis((y - B0.y0) / (B0.y1 - B0.y0));

  // Bölümlerin canlı kısımları
  let n = KAYIT.length - 1;
  let adim = KAYIT[n].adim;
  let kayip = KAYIT[n].kayip;

  if (ben === 0) {
    const q = kis(p * 1.06) * n;
    n = Math.min(n, Math.floor(q + 0.35));
    const i = Math.min(KAYIT.length - 2, Math.floor(q));
    const f = q - i;
    adim = kar(KAYIT[i].adim, KAYIT[i + 1].adim, f);
    kayip = kar(KAYIT[i].kayip, KAYIT[i + 1].kayip, f);
    dogumYaz(n);
  }
  if (etkin.has('yumak')) {
    const d = yum((kis((y - BOL[0].y0) / (BOL[0].y1 - BOL[0].y0)) - 0.03) / 0.82);
    if (Math.abs(d - yumakP) > 1e-4) {
      yumakP = d;
      B.yumak(D.yumak, Y.yumak, d);
      D.yumak.yerles();
    }
  }

  if (etkin.has('harf')) {
    const q = harfKur(yum((kis((y - BOL[1].y0) / (BOL[1].y1 - BOL[1].y0)) - 0.12) / 0.7), azHareket ? 0 : t);

    if (ben === 1) {
      n = q.n;
      adim = q.adim;
      const j = Math.min(n, KAYIT.length - 2);
      kayip = kar(
        KAYIT[j].kayip,
        KAYIT[j + 1].kayip,
        kis((adim - KAYIT[j].adim) / (KAYIT[j + 1].adim - KAYIT[j].adim)),
      );
    }
  }

  kayitSec(n);
  gecEl.forEach((e) => {
    const s = e.closest('section');
    const q = (y - s.offsetTop) / (s.offsetHeight - vh);
    e.classList.toggle('acik', q > +e.dataset.gec);
  });
  if (ben === 6) {
    sokGuncelle(dt);
  }
  for (const d of etkin) {
    D[d].akit(dt);
  }
  adimEl.textContent = say(adim);
  kayipEl.textContent = (ben === 6 && sok > 0 ? Math.max(kayip, sokHata) : kayip)
    .toFixed(2)
    .replace('.', ',');

  // Çizim alanı ve sınıf adları sahneyle birlikte dursun
  if (Math.abs(y - (BOL[3].y0 + BOL[3].y1) / 2) < (BOL[3].y1 - BOL[3].y0) / 2 + vh) {
    const q = kis(y, BOL[3].y0, BOL[3].y1) - BOL[3].y0;
    cz.style.transform = `translate(${cz.konum[0]}px, ${cz.konum[1] + q}px)`;
    cz.style.left = cz.style.top = 0;
    sinifEl.forEach((e) => {
      e.style.left = `${e.konum[0]}px`;
      e.style.top = `${e.konum[1] + q}px`;
    });
    const g = etkin.has('goz') && ben === 3 ? 1 - yum(Math.abs(a.d === 'goz' ? k : 1 - k) * 4) : 0;
    $('#siniflar').style.opacity = cz.style.opacity = g;
  }

  // Konuşma
  const o = B0.ses ? 1 - yum((a.b === ben ? k : 1 - k) * 3) : 0;
  if (B0.ses) {
    konus.adim(dt);
  }
  const hata = ben === 6 ? sok : 0;
  kan.savruk = azHareket ? 0 : Math.max(kis((kayip - 0.56) / 3) ** 0.8 * 0.55, hata ** 1.5 * 0.7);
  sesCiz(B0.ses, o);
  // İplik titreşimi
  fare.lerp(fareH, 1 - Math.exp(-dt * 12));
  if (fareH.x > 5) {
    fare.set(9, 9);
  }
  tel *= Math.exp(-dt * 1.8);
  ip.u.uFare.value.copy(fare);
  ip.u.uTel.value = azHareket ? 0 : tel;
  ip.u.uT.value = azHareket ? 0 : t;
  ip.u.uKuyruk.value = a.d === 'hayal' ? 1 - k : b.d === 'hayal' ? yum(k * 1.6) : 0;
  ip.u.uIt.value = azHareket ? 0 : [1, 0.25, 0, 0, 0.5, 0.12, 0.8][ben];
  ip.u.uNefes.value = [0.02, 0.006, 0.006, 0.003, 0.012, 0.002, 0.014][ben];
  ip.u.uSav.value = azHareket ? 0 : 1.6;
  cizer.render(sahne, kam);
}

$('#ses').onclick = (e) => {
  const b = e.currentTarget;
  if (ses.acik) {
    ses.kapat();
  } else {
    ses.ac();
  }
  b.setAttribute('aria-pressed', ses.acik);
  b.textContent = ses.acik ? 'Sesi kapat' : 'Sesi aç';
  if (ses.acik) {
    ses.cal(0, 0.3);
    setTimeout(() => ses.cal(4, 0.3), 160);
    setTimeout(() => ses.cal(7, 0.3), 320);
  }
};

const ustOlc = () => {
  const u = (e, s) => {
    const a = $(e);
    const b = $(s).querySelector('.sahnelik');
    return a.getBoundingClientRect().top - b.getBoundingClientRect().top - 14;
  };
  B0ust = { buyuk: u('#dogum', '#b0'), son: u('#son', '#b6') };
};

let boyT;
let eskiW = 0;

const boyut = () => {
  if (innerWidth === eskiW && ekran.dik) return;
  eskiW = innerWidth;
  olc();
  kurHepsi();
  czIz();
  ustOlc();
};

addEventListener('resize', () => {
  clearTimeout(boyT);
  boyT = setTimeout(boyut, 120);
});

document.fonts.ready.then(() => {
  olc();
  ustOlc();
});

boyut();
cumleOku();
document.body.classList.add('hazir');
cizer.setAnimationLoop((t) => kare(t / 1000));

if (import.meta.env.DEV) {
  window.__ag = {
    BOL,
    ekran,
    konus,
    D,
    get sok() {
      return sok;
    },
    set sok(v) {
      sok = v;
    },
    sec,
    get kay() {
      return kay;
    },
    get simdi() {
      return simdi;
    },
  };
}
