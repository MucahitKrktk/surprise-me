// Kat: kaydırdıkça katlanan tek bir kâğıt. Dünyaları, geçişleri ve yazıları birbirine bağlar
import '@fontsource-variable/schibsted-grotesk';
import '@fontsource-variable/sometype-mono';
import '@fontsource-variable/big-shoulders-stencil';
import '@fontsource/young-serif';
import '@fontsource/rammetto-one';
import '@fontsource/bungee';
import '@fontsource/monoton';
import '@fontsource/alfa-slab-one';
import '@fontsource/dela-gothic-one';
import '@fontsource/milonga';
import './style.css';
import * as THREE from 'three';
import { Gecis } from './gecis.js';
import { katYaz, yum } from './olcu.js';
import { DUNYALAR, bul, hedef, katAt, rotaKur } from './rota.js';
import { Sayfa } from './dunya/sayfa.js';
import { Hayvan } from './dunya/hayvan.js';
import { Sehir } from './dunya/sehir.js';
import { Dag } from './dunya/dag.js';
import { Isik } from './dunya/isik.js';
import { Ay } from './dunya/ay.js';
import { Gunes } from './dunya/gunes.js';
import { Galaksi } from './dunya/galaksi.js';
import { Kulak } from './kulak/kulak.js';
import { Ses } from './ses.js';

const $ = (s) => document.querySelector(s);
const SON = DUNYALAR.length - 1;
history.scrollRestoration = 'manual';

const r = new THREE.WebGLRenderer({
  canvas: $('#gl'),
  antialias: false,
  powerPreference: 'high-performance',
});
r.shadowMap.enabled = true;
r.outputColorSpace = THREE.LinearSRGBColorSpace; // renk dönüşümünü son geçiş yapar
r.info.autoReset = false;

const rota = rotaKur();
const gecis = new Gecis(r);
const sayfa = new Sayfa();
const dunyalar = [
  sayfa,
  new Hayvan(),
  new Sehir(),
  new Dag(),
  new Isik(),
  new Ay(),
  new Gunes(),
  new Galaksi(),
  sayfa,
];
const ses = new Ses();

// Yazılar
const bolumler = [...document.querySelectorAll('.dunya')].map((el) => ({
  el,
  anlar: [...el.querySelectorAll('.an')].map((a) => ({
    a,
    bas: +a.dataset.bas,
    son: +a.dataset.son,
    yan: a.classList.contains('sol') ? -1 : a.classList.contains('sag') ? 1 : 0,
  })),
}));

const yigin = DUNYALAR.map((d, i) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.innerHTML = `<span>${d.ad}</span><i></i>`;
  b.setAttribute('aria-label', `${d.ad} sayfasına git`);
  b.addEventListener('click', () => git(i));
  $('#yigin').append(b);
  return b;
});

let H = innerHeight;
let u = 0;
let uH = 0;
let yan = 0;
let simdi = -1;
let kati = 0;
const fare = { x: 0, y: 0 };
const ham = { x: 0, y: 0, var: false };

function git(i) {
  const p = i === 0 ? 0 : i === SON ? 0 : 0.07;
  scrollTo({ top: hedef(rota, i, p) * H, behavior: 'instant' });
  uH = scrollY / H;
  if (Math.abs(uH - u) > 3) {
    // Uzaksa arayı koşma: bir ekran öncesinden gir
    u = uH - Math.sign(uH - u) * 1.2;
  }
}

const kulak = new Kulak({ git, hisir: () => ses.cal('hisir') });

function boyutla() {
  const w = innerWidth;
  const oran = scrollY / H;
  // Telefonda adres çubuğu açılıp kapanınca yol zıplamasın
  const h = $('#gl').clientHeight || innerHeight;
  const px = Math.min(devicePixelRatio || 1, 2, Math.sqrt(3.4e6 / (w * h)));
  H = h;
  $('#yol').style.height = `${(rota.toplam + 1) * H}px`;
  scrollTo(0, oran * H);
  r.setPixelRatio(px);
  r.setSize(w, h, false);
  gecis.boyut(Math.round(w * px), Math.round(h * px));
  new Set(dunyalar).forEach((d) => d.boyut(w, h));
}

const durum = (i, yer, t, dt) => {
  const a = yer.a === i;
  const gelen = yer.b === i;
  const [k0, k1] = DUNYALAR[i].kat;
  return {
    p: gelen ? 0 : yer.b !== null ? 1 : yer.p,
    gir: gelen ? yer.m : 1,
    cik: a && yer.b !== null ? yer.m : 0,
    kat: gelen ? k0 : yer.b !== null ? k1 : katAt(yer),
    t,
    dt,
    fare,
    fareHam: ham,
    fareVar: ham.var,
    yan,
    simdi: yer.simdi === i,
    sonda: i === SON,
  };
};

function yazilar(yer) {
  let hedefYan = 0;
  let acikVar = false;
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
      if (yer.p > q.bas - 0.02 && yer.p < q.son) {
        hedefYan = q.yan;
        acikVar = true;
      }
    }
  });
  if (!acikVar) {
    // Yazılar arasında ve geçişte: bir sonraki yazının tarafına hazırlan
    const i = yer.b ?? yer.a;
    const s = bolumler[i].anlar.find((q) => yer.b !== null || q.bas > yer.p);
    hedefYan = yer.b !== null && yer.m < 0.55 ? yan : (s?.yan ?? 0);
  }
  return hedefYan;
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
  const fark = uH - u;
  u += fark * (1 - Math.exp(-dt * 9));
  const yer = bul(rota, u);
  const f = 1 - Math.exp(-dt * 5);
  fare.x += (ham.x - fare.x) * f;
  fare.y += (ham.y - fare.y) * f;
  yan += (yazilar(yer) - yan) * (1 - Math.exp(-dt * 3.2));

  const { a, b, m } = yer;
  const tur = b === null ? null : DUNYALAR[b].gecis;
  r.info.reset();
  if (b === null) {
    dunyalar[a].kare(durum(a, yer, t, dt));
    dunyalar[a].ciz(r, gecis.B);
    gecis.bitir(gecis.B, null, t);
  } else {
    dunyalar[a].kare(durum(a, yer, t, dt));
    dunyalar[a].ciz(r, gecis.A);
    const B = dunyalar[b];
    if (tur === 'burustur') {
      B.u.tA.value = gecis.A.texture;
    } else if (tur === 'uzaklas') {
      B.disk.material.uniforms.t.value = gecis.A.texture;
    }
    B.kare(durum(b, yer, t, dt));
    B.ciz(r, gecis.B);
    if (tur === 'burustur' || tur === 'uzaklas') {
      gecis.bitir(gecis.B, null, t);
    } else {
      gecis.kagit(tur, m, t, B.inis());
      gecis.bitir(gecis.B, tur, t);
    }
  }
  arayuz(yer, tur, Math.abs(fark));
}

function arayuz(yer, tur, hiz) {
  const kat = katAt(yer);
  const n = Math.round(kat);
  const [s1, s2] = $('#sayac').children;
  s1.textContent = `${n} kat`;
  s2.textContent = katYaz(n);
  if (n !== kati) {
    if (yer.a === 0 || yer.simdi === SON || Math.abs(n - kati) < 4) {
      ses.cal('kat');
    }
    kati = n;
  }
  ses.kare(kat, hiz, tur);
  $('#ipucu').style.opacity = u < 0.06 ? 1 : 0;

  // Gökadadaki yerimiz
  const et = $('#burasi');
  if (yer.b === null && yer.a === 7) {
    const [x, y] = dunyalar[7].buradasin();
    et.style.transform = `translate(${((x + 1) / 2) * innerWidth}px, ${((1 - y) / 2) * H}px) translate(-50%, -190%)`;
    et.style.opacity = yum(0.3, 0.36, yer.p) * (1 - yum(0.94, 1, yer.p));
  }
  if (yer.simdi !== simdi) {
    simdi = yer.simdi;
    const d = DUNYALAR[simdi];
    const k = document.documentElement.style;
    k.setProperty('--murekkep', d.murekkep);
    k.setProperty('--renk', d.renk);
    k.setProperty('--alt', DUNYALAR[(simdi + 1) % DUNYALAR.length].renk);
    $('meta[name=theme-color]').content = simdi === 0 ? '#fffdf8' : d.renk;
    yigin.forEach((q, i) =>
      i === simdi ? q.setAttribute('aria-current', 'true') : q.removeAttribute('aria-current'),
    );
    kulak.girdi(simdi);
  }
}

// Dokunma ve fare
const yerAl = (e) => [(e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / H) * 2];
const suan = () => {
  const y = bul(rota, u);
  return y.b === null ? y : null;
};
const gl = $('#gl');
let basili = null;
addEventListener('pointermove', (e) => {
  [ham.x, ham.y] = yerAl(e);
  ham.var = true;
  kulak.bak(e.clientX, e.clientY);
  const y = suan();
  if (y && e.pointerType === 'mouse') {
    gl.style.cursor = y.a > 0 && y.a < SON && dunyalar[y.a].ustunde(ham.x, ham.y) ? 'pointer' : 'default';
  }
  if (basili && y?.a === 5) {
    dunyalar[5].surukle(ham.x);
  }
});
gl.addEventListener('pointerdown', (e) => {
  basili = [e.clientX, e.clientY];
  [ham.x, ham.y] = yerAl(e);
  ham.var = true;
  if (suan()?.a === 0) {
    sayfa.bas(bul(rota, u).p > 0.62);
    if (sayfa.zorla) {
      ses.cal('hisir');
    }
  }
});
const birak = (e) => {
  sayfa.bas(false);
  if (basili && e.type === 'pointerup' && Math.hypot(e.clientX - basili[0], e.clientY - basili[1]) < 9) {
    const y = suan();
    if (y && y.a > 0 && y.a < SON) {
      ses.cal(dunyalar[y.a].dokun(...yerAl(e)));
    }
  }
  basili = null;
  if (e.pointerType !== 'mouse') {
    ham.var = false;
  }
};
addEventListener('pointerup', birak);
addEventListener('pointercancel', birak);
document.documentElement.addEventListener('pointerleave', () => (ham.var = false));
gl.addEventListener('contextmenu', (e) => basili && e.preventDefault());

$('#ses').addEventListener('click', async () => {
  const a = await ses.degis();
  $('#ses').textContent = a ? 'Sesi kapat' : 'Sesi aç';
  $('#ses').setAttribute('aria-pressed', a);
});

$('#bastan').addEventListener('click', () => {
  // Kâğıt artık katlanmış bir kâğıt: izleri kalır
  sayfa.dunden = true;
  scrollTo(0, 0);
  u = uH = 0;
  sayfa.boyut(innerWidth, H);
  kulak.soyle('Bak, izler duruyor. Kâğıt unutmaz.', 6000);
});

let bekle;
addEventListener('resize', () => {
  clearTimeout(bekle);
  bekle = setTimeout(boyutla, 120);
});

await Promise.all(
  ['"Young Serif"', '"Alfa Slab One"', '600 "Schibsted Grotesk Variable"'].map((f) => {
    const [, g = '', ad] = f.match(/^(\d+ )?(".*")$/);
    return document.fonts.load(`${g}40px ${ad}`, 'ığşİ katla');
  }),
);
scrollTo(0, 0);
boyutla();
requestAnimationFrame(kare);
document.body.dataset.hazir = '1';
kulak.hatirla();

// Dünyaların gölgelendiricileri sırayla, takılma olmasın diye önceden derlenir
for (const d of dunyalar.slice(1, -1)) {
  await r.compileAsync(d.sahne, d.kamera).catch(() => {});
}
for (const s of [gecis.katSahne, gecis.serSahne]) {
  await r.compileAsync(s, gecis.kam).catch(() => {});
}
if (import.meta.env.DEV) {
  window.__kat = { rota, dunyalar, r, DUNYALAR }; // yalnızca geliştirirken: sınama betikleri kullanır
}
