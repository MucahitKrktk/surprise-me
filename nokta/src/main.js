// Nokta: dünyaları, geçişleri, kaydırmayı ve botu birbirine bağlar
import '@fontsource-variable/literata/index.css';
import '@fontsource-variable/league-gothic/index.css';
import '@fontsource-variable/kufam/index.css';
import '@fontsource-variable/pixelify-sans/index.css';
import '@fontsource-variable/anybody/standard.css';
import '@fontsource-variable/doto/index.css';
import '@fontsource/poiret-one/index.css';
import '@fontsource/caprasimo/index.css';
import './stil.css';
import * as THREE from 'three';
import { DUNYALAR, KAGIT } from './dunyalar.js';
import { rotaKur, bul, omur, hedef, kapiGeometrisi, kis, kar, yumusak } from './yolculuk.js';
import { Kompozit } from './kompozit.js';
import { Sayfa } from './sayfa.js';
import { Nokta } from './nokta/nokta.js';
import { MADDE } from './nokta/beden.js';
import { SesMotoru } from './ses-motoru.js';
import { KaraDelik } from './worlds/karadelik.js';
import { Deniz, derinlik } from './worlds/deniz.js';
import { Cini, SIR } from './worlds/cini.js';
import { Aycicegi, ALTIN_ACI } from './worlds/aycicegi.js';
import { Sehir } from './worlds/sehir.js';
import { Ses, titresim } from './worlds/ses.js';
import { Atom } from './worlds/atom.js';

const $ = (s) => document.getElementById(s);
const sakin = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const SINIF = [KaraDelik, Deniz, Cini, Aycicegi, Sehir, Ses, Atom];
const ADET = SINIF.length;
const rota = rotaKur(DUNYALAR.map((d) => d.boy));

let renderer = null;

try {
  renderer = new THREE.WebGLRenderer({
    canvas: $('gl'),
    antialias: false,
    powerPreference: 'high-performance',
  });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.setClearColor('#ffffff');
} catch {
  document.body.classList.add('glyok');
}

const kompozit = renderer && new Kompozit(renderer);
const sayfa = new Sayfa($('kagit'));
const ses = new SesMotoru();
const dunyalar = new Array(ADET).fill(null);
const RT = [0, 1].map(() => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }));

// ---- Boyut ve çözünürlük ----
let W = 1;
let H = 1;
let kalite = 1;
let px = 1;
$('yol').style.height = `${(rota.toplam + 1) * 100}svh`;

function boyutla() {
  const r = $('gl').getBoundingClientRect();
  W = Math.max(1, Math.round(r.width || innerWidth));
  H = Math.max(1, Math.round(r.height || innerHeight));
  px = Math.min(devicePixelRatio || 1, 1.75) * kalite;
  if (renderer) {
    renderer.setPixelRatio(px);
    renderer.setSize(W, H, false);
    dunyalar.forEach((d) => d?.boyutla(W, H, px));
  }
  sayfa.boyutla(W, H);
}

function dunya(i) {
  if (!dunyalar[i] && renderer) {
    dunyalar[i] = new SINIF[i](renderer);
    dunyalar[i].boyutla(W, H, px);
  }
  return dunyalar[i];
}

function hedefBoyutla(rt, d) {
  const w = Math.round(W * px * d.olcek);
  const h = Math.round(H * px * d.olcek);
  if (rt.width !== w || rt.height !== h) {
    rt.setSize(w, h);
  }
}

// ---- Girdi ----
const fare = new THREE.Vector2(0, 0);
let fareHiz = 0;
let sonHareket = performance.now();

addEventListener(
  'pointermove',
  (e) => {
    const x = (e.clientX / innerWidth) * 2 - 1;
    const y = 1 - (e.clientY / innerHeight) * 2;
    fareHiz = Math.min(2, fareHiz + Math.hypot(x - fare.x, y - fare.y) * 3);
    fare.set(x, y);
    sonHareket = performance.now();
  },
  { passive: true },
);

$('gl').addEventListener('click', (e) => {
  fare.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2);
  if (yer.tur === 'bas') return nokta.kac();
  if (yer.tur === 'dunya') {
    dunyalar[yer.a]?.tikla?.(fare);
    if (yer.a === 2) {
      ses.cal(440, 'triangle', 1.8, 0.12);
    }
  }
  return undefined;
});

const enCok = () => document.documentElement.scrollHeight - innerHeight;
const kaydirmaU = () => (scrollY / Math.max(1, enCok())) * rota.toplam;
let u = 0;
let yol = 0; // toplam kaydırılan piksel
let ySon = scrollY;
let yukariToplam = 0;
let hizUyari = 0;

addEventListener(
  'scroll',
  () => {
    const d = scrollY - ySon;
    ySon = scrollY;
    if (!gidis) {
      yol += Math.abs(d);
    }
    sonHareket = performance.now();
    if (yer.tur !== 'bas' || kaydirmaU() > 0.02) {
      nokta.kac();
    }
    yukariToplam = d < 0 && !gidis ? yukariToplam - d : 0;
    if (yukariToplam > innerHeight * 1.6 && !bayrak.yukari) {
      bayrak.yukari = true;
      nokta.soyle('Yukarı mı? Olur. Ters de çalışıyor.', 'unlem');
    }
  },
  { passive: true },
);

const bayrak = {};

// Uzak dünyalara yumuşak ama kısa bir düşüş
let gidis = null;

function git(i, p = 0.1, sonra) {
  const son = (hedef(rota, i, p) / rota.toplam) * enCok();
  if (sakin) {
    scrollTo(0, son);
    u = kaydirmaU();
    sonra?.();
    return;
  }
  gidis = {
    bas: scrollY,
    son,
    t: 0,
    sure: kis(0.9 + (Math.abs(son - scrollY) / innerHeight) * 0.13, 1.2, 4.2),
    sonra,
  };
}

['wheel', 'touchstart', 'keydown'].forEach((o) =>
  addEventListener(
    o,
    (e) => {
      if (o !== 'keydown' || /Arrow|Page|Home|End/.test(e.key)) {
        gidis = null;
      }
    },
    { passive: true },
  ),
);

// ---- Nokta ----
let yer = bul(rota, 0);

const nokta = new Nokta({
  sakin,

  baglam: () => ({
    dunya: yer.dunya,
    derinlik: derinlik(yer.dunya === 1 ? yer.p : 0),
    hz: dunyalar[5]?.hz ?? 200,
    aci: dunyalar[3]?.aci ?? ALTIN_ACI,
    kb: Math.round((dunyalar[4]?.bayt() ?? 0) / 1024),
  }),

  eylem(e) {
    if (e.tur === 'kacti') {
      $('ses-dugme').classList.add('acik');
      return;
    }
    if (e.tur === 'git') {
      const son = { fisek: () => fisekler(), olc: () => dunyalar[6]?.olc() }[e.sonra];
      git(e.dunya, e.dunya === 6 ? 0.55 : 0.1, son);
    }
    if (e.tur === 'ses') {
      sesAyarla(e.acik);
    }
    if (e.tur === 'fisek') {
      fisekler();
    }
    if (e.tur === 'olc') {
      dunyalar[6]?.olc();
    }
    if (e.tur === 'sars') {
      document.body.classList.remove('sars');
      requestAnimationFrame(() => document.body.classList.add('sars'));
      if (dunyalar[5]) {
        dunyalar[5].vurus = 1;
      }
      dunyalar[2]?.dalga_(0, 0);
    }
  },
});

function fisekler() {
  for (let i = 0; i < 6; i++) {
    setTimeout(
      () => dunyalar[4]?.tikla(new THREE.Vector2(Math.random() * 1.5 - 0.75, 0.15 + Math.random() * 0.6)),
      i * 330,
    );
  }
}

setTimeout(() => nokta.kac(), 2600);

// ---- Ses ----
function sesAyarla(a) {
  const acik = ses.ayarla(a);
  $('ses-dugme').textContent = acik ? 'Sesi kapat' : 'Sesi aç';
  $('ses-dugme').setAttribute('aria-pressed', acik);
  $('ses-plaka').textContent = acik ? 'Plakayı sustur' : 'Plakayı duy';
  ses.dunyaya(yer.dunya);
}

$('ses-dugme').addEventListener('click', () => sesAyarla(!ses.acik));
$('ses-plaka').addEventListener('click', () => sesAyarla(!ses.acik));

// ---- Gezgin ----
const gezgin = DUNYALAR.map((d, i) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.innerHTML = `<span>${d.ad}</span>`;
  b.addEventListener('click', () => git(i, 0.08));
  $('gezgin').append(b);
  return b;
});

// ---- Dünya denetimleri ----
$('aci-surgu').addEventListener('input', (e) => {
  dunya(3).elle = +e.target.value;
});

$('aci-don').addEventListener('click', () => {
  dunya(3).elle = ALTIN_ACI;
  $('aci-surgu').value = ALTIN_ACI;
});

$('piksel').addEventListener('input', (e) => {
  const d = dunya(4);
  d.piksel = +e.target.value;
  d.cozunurluk();
});

const PALET = [
  ['#ffcdb8', '#34051a'],
  ['#e4f7c4', '#0e2f28'],
  ['#fff3d6', '#c22a12'],
  ['#c9f3ff', '#141a5e'],
  ['#ffffff', '#000000'],
];

let palet = 0;

function paletKur(i) {
  palet = i % PALET.length;
  const [a, k] = PALET[palet];
  dunya(4).renkKur(a, k);
  Object.assign(DUNYALAR[4], { murekkep: a, zemin: k });
  MADDE.sehir.renk = a;
  const s = document.querySelector('.dunya.sehir');
  s.style.setProperty('--murekkep', a);
  s.style.setProperty('--zemin', k);
  s.style.color = a;
  if (yer.dunya === 4) {
    temaKur(4);
  }
}

$('palet').addEventListener('click', () => paletKur(palet + 1));
$('frekans').addEventListener('input', (e) => {
  dunya(5).elle = +e.target.value;
});
$('olc').addEventListener('click', () => dunya(6).olc());
$('bastan').addEventListener('click', () => git(-1));

DUNYALAR.forEach((d) => {
  const s = document.querySelector(`.dunya.${d.id}`);
  s.style.setProperty('--murekkep', d.murekkep);
  s.style.setProperty('--zemin', d.zemin);
  s.style.setProperty('--vurgu', d.vurgu);
  s.style.color = d.murekkep;
});

// Motif tahtası: her çizgi 8 dönüş × 2 ayna = 16 kopya
(() => {
  const t = $('motif');
  const c = t.getContext('2d');
  const B = 512;
  const tam = document.createElement('canvas');
  tam.width = tam.height = B;
  const k = tam.getContext('2d');
  let renk = SIR.kobalt;
  let son = null;

  const kopyala = (cx, f) => {
    for (let i = 0; i < 8; i++) {
      for (const a of [1, -1]) {
        cx.save();
        cx.translate(B / 2, B / 2);
        cx.rotate((i * Math.PI) / 4);
        cx.scale(1, a);
        f(cx);
        cx.restore();
      }
    }
  };

  const yildiz = (cx, r) => {
    cx.beginPath();
    for (let i = 0; i < 16; i++) {
      const q = i % 2 ? r * 0.7654 : r;
      cx.lineTo(B / 2 + Math.cos((i * Math.PI) / 8) * q, B / 2 + Math.sin((i * Math.PI) / 8) * q);
    }
    cx.closePath();
  };

  const goster = () => {
    c.clearRect(0, 0, B, B);
    c.save();
    yildiz(c, B * 0.49);
    c.clip();
    c.drawImage(tam, 0, 0);
    c.restore();
    yildiz(c, B * 0.488);
    c.strokeStyle = '#0d2a6b';
    c.lineWidth = 5;
    c.stroke();
  };

  const sil = () => {
    k.fillStyle = SIR.beyaz;
    k.fillRect(0, 0, B, B);
    yildiz(k, B * 0.455);
    k.strokeStyle = SIR.firuze;
    k.lineWidth = 11;
    k.stroke();
    goster();
  };
  const nk = (e) => {
    const r = t.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width - 0.5) * B, ((e.clientY - r.top) / r.height - 0.5) * B];
  };

  const ciz = (e) => {
    const n = nk(e);
    const a = son ?? n;
    kopyala(k, (cx) => {
      cx.strokeStyle = renk;
      cx.lineWidth = 15;
      cx.lineCap = 'round';
      cx.beginPath();
      cx.moveTo(...a);
      cx.lineTo(n[0] + 0.01, n[1]);
      cx.stroke();
    });
    son = n;
    goster();
    dunya(2)?.motifKur(tam);
  };

  t.addEventListener('pointerdown', (e) => {
    t.setPointerCapture(e.pointerId);
    son = null;
    ciz(e);
  });
  t.addEventListener('pointermove', (e) => {
    if (e.buttons) {
      const l = e.getCoalescedEvents?.();
      for (const x of l?.length ? l : [e]) {
        ciz(x);
      }
    }
  });
  t.addEventListener('pointerup', () => {
    son = null;
  });

  const dugmeler = [
    ['kobalt', 'Kobalt'],
    ['firuze', 'Firuze'],
    ['mercan', 'Mercan'],
    ['yesil', 'Yeşil'],
    ['beyaz', 'Beyaz'],
  ].map(([r, ad]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'boya';
    b.style.setProperty('--b', SIR[r]);
    b.setAttribute('aria-label', ad);
    b.setAttribute('aria-pressed', r === 'kobalt');
    b.addEventListener('click', () => {
      renk = SIR[r];
      dugmeler.forEach((x) => x.setAttribute('aria-pressed', x === b));
    });
    return b;
  });

  const s = document.createElement('button');
  s.type = 'button';
  s.textContent = 'Sil';
  s.addEventListener('click', () => {
    sil();
    dunya(2)?.motifSil();
  });
  $('boyalar').append(...dugmeler, s);
  sil();
})();

// ---- Metin anları ----
const anlar = DUNYALAR.flatMap((d, i) =>
  [...document.querySelectorAll(`.dunya.${d.id} .an`)].map((el) => ({
    el,
    i,
    bas: +el.dataset.bas,
    son: +el.dataset.son,
    yan: ['sol', 'sag', 'orta', 'ust', 'alt'].find((y) => el.classList.contains(y)),
    acik: null,
  })),
);

const titreyen = $('titreyen');

{
  const m = titreyen.textContent;
  titreyen.setAttribute('aria-label', m);
  titreyen.innerHTML = m
    .split(' ')
    .map(
      (k) =>
        `<span class="kelime" aria-hidden="true">${[...k].map((h) => `<span class="h">${h}</span>`).join('')}</span>`,
    )
    .join(' ');
}

const harfler = [...titreyen.querySelectorAll('.h')];
const kayma = { x: 0, y: 0 };

function anlariGuncelle(t, dt) {
  let yan = null;

  for (const a of anlar) {
    const o = omur(rota, a.i, u);
    // İlk an kapıdan çıkarken, son an kapıya girerken de biraz görünür.
    const boy = DUNYALAR[a.i].boy;
    const x = o.p + (o.gir < 1 ? (o.gir - 1) * 0.3 : 0) + o.cik * 0.3;
    const g = 0.2 / boy;
    const gir = a.bas === 0 ? yumusak(-0.07, 0.0, x) : yumusak(a.bas - g * 0.2, a.bas + g, x);
    const cik = yumusak(a.son - g, a.son + g * 0.2, x);
    const op = gir * (1 - cik);
    const acik = op > 0.01;
    if (acik) {
      yan = a.yan;
      a.el.style.opacity = op;
      const s = sakin
        ? 1
        : kar(0.86, 1, gir) * (1 + cik * 0.22) * (1 + 0.025 * kis((x - a.bas) / (a.son - a.bas)));
      a.el.style.transform = `scale(${s})`;
    }
    if (acik !== a.acik) {
      a.acik = acik;
      a.el.style.visibility = acik ? 'visible' : 'hidden';
      a.el.inert = !acik;
    }
  }

  const dik = W / H < 1;
  const hx = dik ? 0 : ({ sol: 0.19, sag: -0.19 }[yan] ?? 0);
  const hy = dik ? (yan && yan !== 'ust' ? 0.17 : yan === 'ust' ? -0.1 : 0) : 0;
  const k = 1 - Math.exp(-dt * 2.6);
  // Kapıya girerken sahne ortaya toplanır.
  const m = yer.tur === 'kapi' ? 0 : 1;
  kayma.x += (hx * m - kayma.x) * k;
  kayma.y += (hy * m - kayma.y) * k;

  if (yer.dunya === 0) {
    const s = 1 + yumusak(0.76, 1, yer.p) * 1.5;
    $('uzayan').style.transform = `scale(${1 / Math.sqrt(s)}, ${s})`;
  }
  const dd = $('derinlik');
  const denizde = yer.dunya === 1;
  dd.style.opacity = denizde ? 1 - yumusak(0.95, 1, yer.p) : 0;
  if (denizde) {
    dd.firstElementChild.textContent = derinlik(yer.p).toLocaleString('tr');
  }

  if (yer.dunya === 3 && dunyalar[3]) {
    const d = dunyalar[3];
    $('aci').textContent = d.aci.toLocaleString('tr', {
      minimumFractionDigits: 1,
      maximumFractionDigits: d.elle == null || Math.abs(d.elle - ALTIN_ACI) < 0.006 ? 1 : 2,
    });
    if (d.elle == null) {
      $('aci-surgu').value = d.aci;
    }
  }

  if (yer.dunya === 4 && dunyalar[4]) {
    $('kb').textContent = Math.max(1, Math.round(dunyalar[4].bayt() / 1024)).toLocaleString('tr');
  }

  if (yer.dunya === 5 && dunyalar[5]) {
    const d = dunyalar[5];
    $('hz').textContent = Math.round(d.hz).toLocaleString('tr');
    if (d.elle == null) {
      $('frekans').value = d.k;
    }
    if (yer.p < 0.2 && !sakin) {
      harfler.forEach((h, i) => {
        const f = titresim((i / harfler.length) * 2 - 1, 0.3, d.kip.n, d.kip.m);
        const w = 92 + 42 * f * Math.sin(t * 9 + i * 0.4);
        h.style.fontVariationSettings = `"wdth" ${kis(w, 50, 150).toFixed(1)}`;
      });
    }
  }
}

// ---- Tema ----
let tema = null;

function temaKur(i) {
  const d = DUNYALAR[i] ?? KAGIT;
  const k = document.documentElement.style;
  k.setProperty('--murekkep', d.murekkep);
  k.setProperty('--zemin', d.zemin);
  k.setProperty('--vurgu', d.vurgu);
  document.querySelector('meta[name=theme-color]').content = d.zemin;
  $('gezgin').classList.toggle('acik', i >= 0 && i < ADET);
  gezgin.forEach((b, j) =>
    j === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'),
  );
}

const basla = performance.now();
const gorulen = new Set();

function dunyaDegisti(i) {
  tema = i;
  temaKur(i);
  if (i >= 0 && i < ADET) {
    gorulen.add(i);
  }
  ses.dunyaya(i);
  nokta.dunyaDegisti(i);
  const son = i === ADET;

  if (son) {
    const sn = Math.round((performance.now() - basla) / 1000);
    const m = (yol / 96) * 0.0254;
    const sure = sn >= 60 ? `${Math.floor(sn / 60)} dakika ${sn % 60} saniyede` : `${sn} saniyede`;
    $('ozet').textContent =
      `${sure} parmağınla ${m.toLocaleString('tr', { maximumFractionDigits: 1 })} metre yol aldın, ${gorulen.size} dünya gördün. Hepsi bir cümlenin sonundaydı.`;
    setTimeout(() => {
      if (tema === ADET) {
        nokta.soyle('Yerime döndüm. Ama istersen yine kaçarım.', 'nokta', 7000);
      }
    }, 1500);
  }
}

// ---- Kare ----
function dunyaCiz(i, rt, t, dt, bitis = 0) {
  const d = dunya(i);
  const o = omur(rota, i, u);
  d.kaydir(kayma.x, kayma.y);

  d.guncelle({
    t,
    dt: sakin ? dt * 0.35 : dt,
    p: o.p,
    gir: o.gir,
    cik: o.cik,
    fare: sakin ? SIFIR : fare,
    fareHiz,
    bitis,
  });

  hedefBoyutla(rt, d);
  d.ciz(renderer, rt);
  return d;
}

const SIFIR = new THREE.Vector2();

function sahneCiz(t, dt) {
  const k = kompozit.u;
  k.uT.value = t % 100;
  k.uEn.value = W / H;
  k.uM.value = yer.m;
  k.uMurekkep.value = 0;
  const kapiYaz = (kapi, m) => {
    const g = kapiGeometrisi(kapi, m, W / H);
    k.uMerkez.value.set(g.x, g.y);
    k.uKaynak.value.set(kapi.x, kapi.y);
    k.uR.value = g.r;
    k.uIc.value = g.icOlcek;
    k.uBuyutme.value = g.buyutme;
  };

  if (yer.tur === 'dunya') {
    const d = dunyaCiz(yer.a, RT[yer.a % 2], t, dt);
    k.tA.value = RT[yer.a % 2].texture;
    k.uTonA.value = d.ton;
    k.uBVar.value = false;
  } else if (yer.tur === 'kapi') {
    const A = dunyaCiz(yer.a, RT[yer.a % 2], t, dt);
    const B = dunyaCiz(yer.b, RT[yer.b % 2], t, dt);
    k.tA.value = RT[yer.a % 2].texture;
    k.tB.value = RT[yer.b % 2].texture;
    k.uTonA.value = A.ton;
    k.uTonB.value = B.ton;
    k.uAVar.value = true;
    k.uBVar.value = true;
    k.uDalga.value = B.dalga;
    k.uKenar.value.copy(A.kenar);
    kapiYaz(A.kapi(), yer.m);
  } else {
    // Kâğıt: ilk cümlenin ya da son cümlenin noktasından bakıyoruz.
    const sonda = yer.b === ADET - 1;
    const B = dunyaCiz(yer.b, RT[yer.b % 2], t, dt, sonda ? 1 - yer.m : 0);
    k.tB.value = RT[yer.b % 2].texture;
    k.uTonB.value = B.ton;
    k.uAVar.value = false;
    k.uBVar.value = true;
    k.uDalga.value = 0;
    k.uKenar.value.copy(B.kenar);
    k.uMurekkep.value = sonda ? yumusak(0.45, 0.12, yer.m) : 0;
    kapiYaz(sayfa.kapi(sonda ? 'son' : 'ilk'), yer.m);
  }

  kompozit.ciz();
}

function noktaHedefi() {
  const dik = W / H < 1;
  const kose = { x: innerWidth - (dik ? 44 : 56), y: innerHeight - (dik ? 44 : 56), s: 1, o: 1 };
  const cumle = (h) => {
    const n = sayfa[h].nokta;
    return { x: n.x, y: n.y, s: n.r / (42 * 0.72 * 0.42), o: 1 };
  };
  if (nokta.kip === 'cumlede') return { ...cumle('ilk'), yapis: true };
  if (yer.tur === 'son' && !nokta.acik) return cumle('son');

  // Kapı açılırken önden gidip noktanın yerine geçer, sonra köşesine düşer.
  if (yer.tur === 'kapi' && !nokta.acik && yer.m > 0.02 && yer.m < 0.3) {
    const c = kompozit?.u;
    if (c)
      return {
        x: (c.uMerkez.value.x / (W / H) + 0.5) * W,
        y: (0.5 - c.uMerkez.value.y) * H,
        s: 0.5,
        o: 1 - yumusak(0.16, 0.28, yer.m),
      };
  }

  return kose;
}

let once = performance.now();
let agir = 0;
let kareler = 0;

function kare(simdi) {
  requestAnimationFrame(kare);
  adim(simdi);
}

function adim(simdi) {
  const ham = (simdi - once) / 1000;
  once = simdi;
  const dt = kis(ham, 0.001, 0.05);
  const t = simdi / 1000;

  if (gidis) {
    gidis.t += dt / gidis.sure;
    const e = yumusak(0, 1, gidis.t);
    scrollTo(0, kar(gidis.bas, gidis.son, e));
    if (gidis.t >= 1) {
      const s = gidis.sonra;
      gidis = null;
      if (s) {
        setTimeout(s, 500);
      }
    }
  }

  const hu = kaydirmaU();
  const fark = hu - u;
  u = sakin || Math.abs(fark) < 0.0002 ? hu : u + fark * (1 - Math.exp(-dt * 7.5));
  const oncekiTur = yer.tur;
  yer = bul(rota, u);
  if (yer.dunya !== tema) {
    dunyaDegisti(yer.dunya);
  }
  const kapandi = yer.dunya === ADET && yer.m < 0.05;
  if (kapandi !== $('kapanis').classList.contains('acik')) {
    $('kapanis').classList.toggle('acik', kapandi);
    $('kapanis').inert = !kapandi;
  }
  if (oncekiTur !== yer.tur && (yer.tur === 'kapi' || yer.tur === 'giris') && fark > 0) {
    ses.dusus();
  }
  if (Math.abs(fark) > 3.2 && !gidis && !bayrak.hiz) {
    bayrak.hiz = true;
    nokta.soyle('Yavaş. Midem bulandı, ki midem de yok.', 'unlem');
  }
  if (simdi - sonHareket > 45000 && !bayrak.uyku && nokta.kip === 'kose' && !nokta.acik) {
    bayrak.uyku = true;
    nokta.soyle('Zzz.', 'zz', 9000);
  }
  if (simdi - sonHareket < 200) {
    bayrak.uyku = false;
  }
  fareHiz *= Math.exp(-dt * 4);

  anlariGuncelle(t, dt);
  const kagitta =
    yer.tur === 'bas' || yer.tur === 'giris'
      ? 'ilk'
      : yer.tur === 'cikis' || yer.tur === 'son'
        ? 'son'
        : null;
  sayfa.ciz(kagitta, yer.m);
  if (renderer) {
    sahneCiz(t, dt);
  }
  nokta.guncelle(t, dt, noktaHedefi());
  ses.guncelle(t, dunyalar[5]?.hz ?? 200);

  // Yavaş makinede çözünürlüğü kademeli düşür.
  if (ham < 0.2 && !document.hidden && renderer) {
    kareler++;
    agir += ham;
    if (kareler === 50) {
      if (agir / 50 > 0.026 && kalite > 0.45) {
        kalite *= 0.8;
        boyutla();
      }
      kareler = 0;
      agir = 0;
    }
  }
}

let zamBoyut;

addEventListener('resize', () => {
  clearTimeout(zamBoyut);
  zamBoyut = setTimeout(boyutla, 80);
});

history.scrollRestoration = 'manual';

(async () => {
  boyutla();
  await Promise.race([
    document.fonts.load('460 60px "Literata Variable"', 'Bugş'),
    new Promise((r) => setTimeout(r, 1500)),
  ]);
  boyutla();
  const cengel = DUNYALAR.findIndex((d) => `#${d.id}` === location.hash);
  if (cengel >= 0) {
    scrollTo(0, (hedef(rota, cengel, 0.05) / rota.toplam) * enCok());
    u = kaydirmaU();
  }
  requestAnimationFrame(kare);

  // Ziyaretçi sıkıcı sayfayı okurken dünyalar sırayla hazırlanır.
  if (renderer) {
    for (let i = 0; i < ADET; i++) {
      await new Promise((r) => setTimeout(r, 120));
      const d = dunya(i);
      try {
        await renderer.compileAsync(d.sahne, d.kamera);
      } catch {
        /* ilk çizimde derlenir */
      }
    }
  }
})();

if (import.meta.env.DEV) {
  // Geliştirirken tek tek kare incelemek için: __nokta.bak(2, 0.4)
  window.__nokta = {
    rota,
    dunyalar,
    nokta,
    fare,

    bak(i, p, kapi) {
      const g =
        kapi != null
          ? rota.parcalar.find(
              (q) =>
                q.tur === (i < 0 ? 'giris' : i === ADET - 1 ? 'cikis' : 'kapi') &&
                (i < 0 || i === ADET - 1 || q.i === i),
            )
          : null;
      const x = g ? g.bas + g.boy * kapi : hedef(rota, i, p);
      scrollTo(0, (x / rota.toplam) * enCok());
      u = x;
      return u;
    },

    adim,
    durum: () => ({ yer, kalite, u, W, H, px }),
  };
}
