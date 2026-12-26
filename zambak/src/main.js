// Zambak: zambak sanılanlardan başlayıp zambağın içine kadar giden yol. Dünyaları, geçişleri ve yazıları bağlar
import '@fontsource-variable/figtree';
import '@fontsource-variable/fraunces';
import '@fontsource/cormorant-upright/600.css';
import '@fontsource/gloock';
import '@fontsource/new-rocker';
import '@fontsource/playfair-display-sc/700.css';
import '@fontsource/rowdies/700.css';
import '@fontsource/space-mono/400.css';
import '@fontsource/space-mono/700.css';
import './style.css';
import * as THREE from 'three';
import { DUNYALAR, bul, hedef, rotaKur, yum } from './hesap.js';
import { doku, tuval } from './temel.js';
import { Gecis } from './gecis.js';
import { Nilufer } from './dunya/nilufer.js';
import { Muge } from './dunya/muge.js';
import { Arma } from './dunya/arma.js';
import { Sogan as SoganDunya } from './dunya/sogan.js';
import { Acilis } from './dunya/acilis.js';
import { Polen } from './dunya/polen.js';
import { Gece } from './dunya/gece.js';
import { Yazi } from './dunya/yazi.js';
import { Sut } from './dunya/sut.js';
import { Sogan } from './sogan/sogan.js';
import { Toz } from './toz.js';
import { Ses } from './ses.js';

const $ = (s) => document.querySelector(s);
const SON = DUNYALAR.length - 1;
history.scrollRestoration = 'manual';

const r = new THREE.WebGLRenderer({
  canvas: $('#gl'),
  antialias: false,
  powerPreference: 'high-performance',
});
r.outputColorSpace = THREE.LinearSRGBColorSpace; // renk dönüşümünü son geçiş yapar

await Promise.all(
  ['700 1em "Space Mono"', '600 1em "Cormorant Upright"', '1em "Fraunces Variable"'].map((f) =>
    document.fonts.load(f, 'ACGT ığşİ'),
  ),
);
const harfler = doku(
  tuval(512, 128, (c) => {
    c.fillStyle = '#000';
    c.fillRect(0, 0, 512, 128);
    c.fillStyle = '#fff';
    c.font = '700 150px "Space Mono"';
    c.textAlign = 'center';
    [...'ACGT'].forEach((h, i) => c.fillText(h, i * 128 + 64, 117));
  }),
  { ham: true },
);

const rota = rotaKur();
const gecis = new Gecis(r, harfler);
const golet = new Nilufer();
const dunyalar = [
  golet,
  new Muge(),
  new Arma(),
  new SoganDunya(),
  new Acilis(),
  new Polen(),
  new Gece(),
  new Yazi(harfler),
  new Sut(),
  golet,
];
const [ACILIS, POLEN, GECE] = [4, 5, 6];
const ses = new Ses();
const toz = new Toz((ad) => ses.cal(ad));

const bolumler = [...document.querySelectorAll('.dunya')].map((el) => ({
  el,
  anlar: [...el.querySelectorAll('.an')].map((a) => ({
    a,
    bas: +a.dataset.bas,
    son: +a.dataset.son,
    yan: a.classList.contains('sol') ? -1 : 0,
  })),
}));

const CICEK =
  '<svg viewBox="-14 -14 28 28"><path d="M0 0C-5-5-4-11 0-14 4-11 5-5 0 0ZM0 0C2-7 8-9 12-7 12-2 7 2 0 0ZM0 0C7-2 12 2 12 7 8 9 2 7 0 0ZM0 0C5 5 4 11 0 14-4 11-5 5 0 0ZM0 0C-2 7-8 9-12 7-12 2-7-2 0 0ZM0 0C-7 2-12-2-12-7-8-9-2-7 0 0Z"/></svg>';
const yapraklar = DUNYALAR.map((d, i) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.innerHTML = `<span>${d.ad}</span><i>${CICEK}</i>`;
  b.setAttribute('aria-label', `${d.ad} dünyasına git`);
  b.addEventListener('click', () => git(i));
  $('#sap').append(b);
  return b;
});

let H = innerHeight;
let u = 0;
let uH = 0;
let yan = -1;
let simdi = -1;
const fare = { x: 0, y: 0 };
const ham = { x: 0, y: 0, var: false };

function git(i) {
  scrollTo({ top: hedef(rota, i, i === 0 ? 0 : i === SON ? 0.5 : 0.07) * H, behavior: 'instant' });
  uH = scrollY / H;
  if (Math.abs(uH - u) > 3) {
    // Uzaksa arayı koşma: bir ekran öncesinden gir
    u = uH - Math.sign(uH - u) * 1.2;
  }
}

const sogan = new Sogan({ git, ses: (ad, i) => ses.cal(ad, i) });

function boyutla() {
  const w = innerWidth;
  const oran = scrollY / H;
  // Telefonda adres çubuğu açılıp kapanınca yol zıplamasın
  const h = $('#gl').clientHeight || innerHeight;
  const px = Math.min(devicePixelRatio || 1, 2, Math.sqrt(3.2e6 / (w * h)));
  H = h;
  $('#yol').style.height = `${(rota.toplam + 1) * H}px`;
  scrollTo(0, oran * H);
  r.setPixelRatio(px);
  r.setSize(w, h, false);
  const [pw, ph] = [Math.round(w * px), Math.round(h * px)];
  gecis.boyut(pw, ph);
  toz.boyut(w, h);
  new Set(dunyalar).forEach((d) => d.boyut(w, h, pw, ph));
}

const durum = (i, yer, t, dt) => {
  const gelen = yer.b === i;
  return {
    p: gelen ? 0 : yer.b !== null ? 1 : yer.p,
    gir: gelen ? yer.m : 1,
    cik: yer.a === i && yer.b !== null ? yer.m : 0,
    t,
    dt,
    fare,
    fareHam: ham,
    fareVar: ham.var,
    yan,
    sonda: i === SON,
  };
};

function yazilar(yer) {
  let hedefYan = 0;
  bolumler.forEach(({ el, anlar }, i) => {
    const acik = yer.b === null && yer.a === i;
    el.classList.toggle('acik', acik);
    if (!acik) {
      return;
    }
    for (const q of anlar) {
      const o = yum(q.bas, q.bas + 0.03, yer.p) * (1 - yum(q.son - 0.03, q.son, yer.p));
      q.a.classList.toggle('acik', o > 0.01);
      q.a.style.opacity = o.toFixed(3);
      q.a.style.transform = `translateY(${((1 - yum(q.bas, q.bas + 0.04, yer.p)) * 22 - yum(q.son - 0.04, q.son, yer.p) * 22).toFixed(1)}px)`;
    }
  });
  const s = bolumler[yer.b ?? yer.a].anlar;
  hedefYan = s.length ? -1 : 0;
  return hedefYan;
}

// Geçişin ekrandaki odağı
function odak(tur, a, b) {
  if (tur === 'uzaklas') {
    return b.merkez();
  }
  if (tur === 'damla') {
    const [x, y] = b.merkez();
    return [x, y - 0.42];
  }
  return a.merkez();
}

let once = performance.now();
let ilk = 0;
function kare(z) {
  requestAnimationFrame(kare);
  const dt = Math.min(0.05, (z - once) / 1000);
  once = z;
  ilk ||= z;
  const t = (z - ilk) / 1000;
  uH = scrollY / H;
  u += (uH - u) * (1 - Math.exp(-dt * 9));
  const yer = bul(rota, u);
  const f = 1 - Math.exp(-dt * 5);
  fare.x += (ham.x - fare.x) * f;
  fare.y += (ham.y - fare.y) * f;
  yan += (yazilar(yer) - yan) * (1 - Math.exp(-dt * 3.2));

  const { a, b, m } = yer;
  const A = dunyalar[a];
  A.kare(durum(a, yer, t, dt));
  if (b === null) {
    A.ciz(r, gecis.B);
    gecis.bitir(gecis.B, t);
  } else {
    const B = dunyalar[b];
    A.ciz(r, gecis.A);
    B.kare(durum(b, yer, t, dt));
    B.ciz(r, gecis.B);
    const { gecis: tur } = DUNYALAR[b];
    gecis.gec(tur, m, t, odak(tur, A, B));
  }
  arayuz(yer);
}

function arayuz(yer) {
  $('#ipucu').style.opacity = u < 0.06 ? 1 : 0;
  if (yer.a === POLEN && yer.b === null) {
    $('#cubuk').style.setProperty('--en', `${dunyalar[POLEN].cubuk().toFixed(1)}px`);
  }
  if (dunyalar[GECE].yeni) {
    dunyalar[GECE].yeni = false;
    ses.cal('koku');
  }
  if (yer.simdi !== simdi) {
    simdi = yer.simdi;
    const d = DUNYALAR[simdi];
    const k = document.documentElement.style;
    k.setProperty('--murekkep', d.murekkep);
    k.setProperty('--renk', d.renk);
    document.documentElement.dataset.dunya = d.id;
    $('meta[name=theme-color]').content = d.renk;
    $('#cevap b').textContent = d.cevap;
    yapraklar.forEach((q, i) =>
      i === simdi ? q.setAttribute('aria-current', 'true') : q.removeAttribute('aria-current'),
    );
    sogan.girdi(simdi);
    ses.dunya(simdi);
  }
}

// Dokunma ve fare
const yerAl = (e) => [(e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / H) * 2];
const suan = () => {
  const y = bul(rota, u);
  return y.b === null ? y.a : null;
};
const gl = $('#gl');
let basili = null;

function tozla(e) {
  const i = suan();
  if (i === ACILIS && dunyalar[ACILIS].toz(ham.x, ham.y) && toz.bulas()) {
    ses.cal('toz');
  }
  toz.sur(e.clientX, e.clientY);
  return i;
}

addEventListener('pointermove', (e) => {
  [ham.x, ham.y] = yerAl(e);
  ham.var = true;
  sogan.bak(e.clientX, e.clientY);
  const i = tozla(e);
  if (i !== null && e.pointerType === 'mouse') {
    gl.style.cursor = i !== GECE && dunyalar[i].ustunde(ham.x, ham.y) ? 'pointer' : 'default';
  }
});
gl.addEventListener('pointerdown', (e) => {
  basili = [e.clientX, e.clientY];
  [ham.x, ham.y] = yerAl(e);
  ham.var = true;
  if (e.pointerType !== 'mouse') {
    toz.son = null;
  }
  tozla(e);
});
const birak = (e) => {
  if (basili && e.type === 'pointerup' && Math.hypot(e.clientX - basili[0], e.clientY - basili[1]) < 9) {
    const i = suan();
    if (i !== null) {
      const c = dunyalar[i].dokun(...yerAl(e));
      ses.cal(...(Array.isArray(c) ? c : [c]));
    }
  }
  basili = null;
  if (e.pointerType !== 'mouse') {
    ham.var = false;
    toz.son = null;
  }
};
addEventListener('pointerup', birak);
addEventListener('pointercancel', birak);
document.documentElement.addEventListener('pointerleave', () => (ham.var = false));

$('#ses').addEventListener('click', async () => {
  const a = await ses.degis();
  $('#ses').textContent = a ? 'Sesi kapat' : 'Sesi aç';
  $('#ses').setAttribute('aria-pressed', a);
});

$('#bastan').addEventListener('click', () => {
  scrollTo(0, 0);
  u = uH = 0;
});

let bekle;
addEventListener('resize', () => {
  clearTimeout(bekle);
  bekle = setTimeout(boyutla, 120);
});

scrollTo(0, 0);
boyutla();
requestAnimationFrame(kare);
document.body.dataset.hazir = '1';
sogan.hatirla();

// Gölgelendiriciler sırayla, takılma olmasın diye önceden derlenir
const parca = [...Object.values(gecis.tur), ...new Set(dunyalar)].flatMap((d) => [
  d,
  ...Object.values(d).filter((q) => q?.sahne),
]);
for (const d of parca) {
  await r.compileAsync(d.sahne, d.kamera).catch(() => {});
}
if (import.meta.env.DEV) {
  window.__kat = { rota, dunyalar, r, DUNYALAR, toz }; // yalnızca geliştirirken: sınama betikleri kullanır
}
