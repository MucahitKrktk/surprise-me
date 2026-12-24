// Tesadüf: apartmanı, sakinlerini, kamerayı ve hafızayı birbirine bağlar
import * as THREE from 'three';
import '@fontsource-variable/anybody/wdth.css';
import '@fontsource-variable/shantell-sans/wght.css';
import '@fontsource-variable/instrument-sans/wght.css';
import './stil.css';
import { SAKIN, DAIRE, KEDI, ZIL, KESINTI, KARSILAMA } from './sakinler.js';
import { KH, OE, ME, DR, DV, KAT, ortaX, yer, yol, yolda } from './yer.js';
import { durum, madde, uyuyor, gunes, yaz, GUN } from './hayat.js';
import { malzeme, ortak } from './malzeme.js';
import { binaKur, LAMBA } from './bina.js';
import { Bebek, Kedi } from './bebek.js';
import { golgeler } from './yapi.js';
import { Gok, gokRenk } from './gok.js';
import { Roman } from './roman.js';
import { Ses } from './ses.js';

const $ = (s) => document.querySelector(s);
const kis = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

const yum = (x) => {
  x = kis(x);
  return x * x * (3 - 2 * x);
};

const azHareket = matchMedia('(prefers-reduced-motion: reduce)').matches;
const kaba = matchMedia('(pointer: coarse)').matches;

// ---- hafıza: yalnızca bu tarayıcıda durur ----
const ANAHTAR = 'tesaduf-apartmani';
let hafiza = { ad: '', kediAd: '', adlar: [], hediye: [], son: 0 };

try {
  Object.assign(hafiza, JSON.parse(localStorage.getItem(ANAHTAR) ?? '{}'));
} catch {
  /* boş başla */
}

const sakla = () => {
  try {
    localStorage.setItem(ANAHTAR, JSON.stringify({ ...hafiza, son: Date.now() }));
  } catch {
    /* özel pencere */
  }
};

const gunler = hafiza.son ? Math.floor((Date.now() - hafiza.son) / 864e5) : null;
const roman = new Roman({ dokunma: kaba, gunler, ad: hafiza.ad });

// ---- sahne ----
const cizer = new THREE.WebGLRenderer({
  canvas: $('#sahne'),
  antialias: true,
  powerPreference: 'high-performance',
});

cizer.shadowMap.enabled = true;
cizer.shadowMap.type = THREE.PCFShadowMap;
const sahne = new THREE.Scene();
const kam = new THREE.PerspectiveCamera(20, 1, 1, 260);
const gok = new Gok();
const gunIsigi = new THREE.DirectionalLight('#fff', 2);
gunIsigi.castShadow = true;
gunIsigi.shadow.mapSize.setScalar(kaba ? 1024 : 2048);
Object.assign(gunIsigi.shadow.camera, { left: -16, right: 16, top: 16, bottom: -14, near: 1, far: 90 });
gunIsigi.shadow.bias = -0.0006;
gunIsigi.shadow.normalBias = 0.03;
gunIsigi.target.position.set(0, 8, 2);
const kubbe = new THREE.HemisphereLight('#cfe6ff', '#b89a86', 1);
sahne.add(gok.mesh, gunIsigi, gunIsigi.target, kubbe);
const mat = malzeme();
const { bina, golge, taksi, parca } = binaKur(mat);
sahne.add(bina, golge, taksi, ...Object.values(parca));

const KIM = Object.keys(SAKIN);
const bebek = Object.fromEntries(KIM.map((k) => [k, new Bebek(mat, SAKIN[k].gorunum)]));
bebek.sen = new Bebek(mat, { ten: '#d8a582', sac: '#2a1d1a', ust: '#ffc233', alt: '#31335c' });
bebek.kedi = new Kedi(mat);
for (const b of Object.values(bebek)) {
  sahne.add(b.g);
}
const TUM = Object.keys(bebek);
const ayak = golgeler(TUM.map(() => [0, -50, 0, 0.3, 0.3, 0]));
sahne.add(ayak.m);

// Çatı yazısı
const tabela = new THREE.Mesh(
  new THREE.PlaneGeometry(13.6, 2.5),
  new THREE.MeshBasicMaterial({ transparent: true, color: '#fff' }),
);

tabela.position.set(0, KAT * KH + 3.95, 2.4);

function tabelaCiz() {
  const c = document.createElement('canvas');
  c.width = 2048;
  c.height = 376;
  const x = c.getContext('2d');
  x.font = '850 300px "Anybody Variable"';
  x.fontStretch = 'expanded';
  x.textAlign = 'center';
  x.textBaseline = 'alphabetic';
  x.fillStyle = '#fff';
  const en = x.measureText('TESADÜF').width;
  x.setTransform(1960 / en, 0, 0, 1, 1024, 350);
  x.fillText('TESADÜF', 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.anisotropy = 8;
  t.colorSpace = THREE.SRGBColorSpace;
  tabela.material.map = t;
  tabela.material.needsUpdate = true;
}

sahne.add(tabela);
document.fonts.load('850 300px "Anybody Variable"', 'TESADÜF').then(tabelaCiz, tabelaCiz);

// ---- kamera ----
const ekran = { w: 1, h: 1, dik: false };
const bak = { x: 0, y: 9, b: 21 };
const bakH = { x: 0, y: 9, b: 21 };
let odak = null; // 'Z'..'8' | 'kedi' | 'merdiven' | null
const kayma = new THREE.Vector2();
const kaymaH = new THREE.Vector2();

function kadraj() {
  const o = ekran.w / ekran.h;

  if (!odak) {
    // bütün bina
    const b = ekran.dik ? 24.2 / o : Math.max(23.4, 34 / o);
    Object.assign(bakH, ekran.dik ? { x: 0, y: 8.6 - b * 0.015, b } : { x: 0, y: 8.75, b });
  } else if (odak === 'merdiven') {
    const b = ekran.dik ? 11.5 : 11.2;
    Object.assign(bakH, {
      x: ekran.dik ? 0 : -1.5,
      y: 2.35 * KH - (ekran.dik ? 0.1 : 0.5),
      b: ekran.dik ? Math.max(b, 4.6 / o) * 1.45 : b,
    });
  } else {
    let x;
    let y;
    let b;

    if (odak === 'kedi') {
      const g = bebek.kedi.g.position;
      x = g.x;
      y = g.y + 1;
      b = ekran.dik ? 7.4 / o : 6.2;
    } else {
      const d = DAIRE[odak];
      x = ortaX[d.yan];
      y = d.kat * KH + 1.4;
      b = ekran.dik ? 8.6 / o : Math.max(5.6, 13.4 / o);
    }

    if (!ekran.dik) {
      x -= b * o * 0.085;
    } else {
      y += b * 0.03;
    }
    Object.assign(bakH, { x, y, b });
  }
}

function boyut() {
  ekran.w = innerWidth;
  ekran.h = innerHeight;
  ekran.dik = ekran.w < 821 || ekran.w / ekran.h < 1;

  cizer.setPixelRatio(Math.min(devicePixelRatio, kaba ? 1.75 : 2));
  cizer.setSize(ekran.w, ekran.h, false);
  kam.aspect = ekran.w / ekran.h;
  kadraj();
}

const V = new THREE.Vector3();

const ekrana = (x, y, z) => {
  V.set(x, y, z).project(kam);
  return [(V.x * 0.5 + 0.5) * ekran.w, (0.5 - V.y * 0.5) * ekran.h];
};

// ---- zaman ----
const simdiDk = () => {
  const d = new Date();
  return d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60;
};

let kip = 'canli';
let t = simdiDk();
let tH = t;
let hiz = 1 / 60;

const kipSec = (k) => {
  kip = k;
  $('#oynat').textContent = k === 'oyna' ? 'Durdur' : 'Günü oynat';
  $('#simdi').disabled = k === 'canli';
  $('#saat-n').textContent =
    k === 'canli' ? 'Şu an, senin saatinle' : k === 'acilis' ? 'Bugün buraya kadar' : '';
};

const kediSal = () => {
  if (gorev.kedi && !karsila && !kesinti && !gorev.kedi.donus) {
    birak('kedi');
  }
};

function sar(dkk) {
  if (kesinti) {
    kesintiBitir();
  }
  kediSal();
  if (kip === 'canli' || kip === 'acilis') {
    tH = t;
  }
  kipSec('serbest');
  tH += dkk;
  roman.ekle('sar', {}, tH);
}

// ---- geçici görevler: programın dışına çıkanlar ----
const gorev = {};
const konum = {}; // ekranda şu an nerede

function neredeyim(kim) {
  const p = konum[kim];
  if (!p || !p.gorunur) return yer('sokak');
  if (p.y >= KAT * KH - 0.1) return { tur: 'cati', k: KAT, x: p.x, y: KAT * KH, z: p.z };
  if (p.z > DR + 0.2) return { tur: 'sokak', k: 0, x: p.x, y: 0, z: p.z };
  const k = kis(Math.round(p.y / KH), 0, KAT - 1);

  if (Math.abs(p.x) > ME / 2 + DV / 2) {
    const yan = p.x < 0 ? 'sol' : 'sag';
    return {
      tur: 'oda',
      daire: Object.keys(DAIRE).find((d) => DAIRE[d].kat === k && DAIRE[d].yan === yan),
      yan,
      k,
      x: p.x,
      y: k * KH,
      z: p.z,
    };
  }

  return { tur: 'merdiven', k, x: p.x, y: k * KH, z: p.z };
}

function gonder(kim, hedef, poz, hizi = 4.6) {
  gorev[kim] = { yol: yol(neredeyim(kim), hedef), d: 0, hedef, poz, hiz: hizi };
}

function birak(kim) {
  const g = gorev[kim];
  if (!g) return;
  if (kim === 'sen') {
    gonder('sen', yer('8:sen'), 'ayakta', 5.4);
    gorev.sen.donus = true;
    return;
  }
  const d = durum(kim, t, 1 / 60);
  gorev[kim] = {
    yol: yol(neredeyim(kim), d.e?.yer ?? d),
    d: 0,
    hedef: d.e.yer,
    poz: d.poz,
    hiz: 4.6,
    donus: true,
  };
}

function kimNerede(kim, dt) {
  // Eve dönerken saat sarıldıysa dönüş geçersizdir, programdaki yerinden sürer
  if (kim !== 'sen' && gorev[kim]?.donus && madde(kim, t).yer !== gorev[kim].hedef) {
    delete gorev[kim];
  }
  const g = gorev[kim];
  if (g) {
    g.d += g.hiz * dt;
    if (g.d < g.yol.L)
      return { ...yolda(g.yol, g.d), poz: 'yuru', yurudu: g.d, h: 0, gorunur: true, varis: false };
    if (!g.donus) return { ...g.hedef, h: g.hedef.h ?? 0, poz: g.poz, yurudu: 0, gorunur: true, varis: true };
    delete gorev[kim];
    if (kim === 'sen') return null; // senin programın yok, dairende imleci izlersin
  }
  return durum(kim, t, hiz);
}

// ---- balon ----
const balon = $('#balon');
let balonKim = null;
let balonSon = 0;

function soyle(kim, s, sure = 1.9 + s.length * 0.05) {
  balonKim = kim;
  balonSon = an + sure;
  balon.textContent = s;
  balon.classList.add('acik');
  if (kim === 'kedi') {
    ses.miyav();
  }
  return sure;
}

const ses = new Ses();

// ---- anlatım ----
const kimEl = $('#kim');
const neEl = $('#ne');
let sozAnahtar = '';

function sozYaz(baslik, ...satir) {
  const a = baslik + satir.join('|');
  if (a === sozAnahtar) return;
  sozAnahtar = a;
  kimEl.textContent = baslik;
  neEl.replaceChildren(
    ...satir.filter(Boolean).map((s) => {
      const p = document.createElement('p');
      p.textContent = s;
      return p;
    }),
  );
}

// ozel: süreli anlatım
let vitrin = null;
let vitrinSon = 0;
let ozel = null;

const duyur = (b, s, sure = 9) => {
  ozel = { b, s, son: an + sure };
};
const evdekiler = (d) => KIM.filter((k) => konum[k]?.gorunur && konum[k].varis && konum[k].daire === d);
const kediBurada = (d) => konum.kedi?.varis && konum.kedi.daire === d;

function anlat() {
  if (kesinti) {
    sozYaz('Elektrik yok', 'Herkes mumla merdivene çıktı. Dinle.');
    return;
  }
  if (ozel && an < ozel.son && !odak) {
    sozYaz(ozel.b, ozel.s);
    return;
  }
  if (odak === 'kedi') {
    const e = madde('kedi', t);
    sozYaz('Kedi', konum.kedi.varis ? e.soz : 'Bir yere gidiyor. Acelesi yok.');
    return;
  }

  if (odak === '8') {
    if (hafiza.ad) {
      sozYaz(
        hafiza.ad,
        karsila
          ? 'Komşular geldi.'
          : kaba
            ? 'Burası senin dairen. Dokunduğun yere yürürsün.'
            : 'Burası senin dairen. İmleci oynat, evde dolaş.',
        hafiza.hediye.length && !karsila && $('#kedi-form').hidden
          ? 'Hediyeler duruyor. Aşure tabağını boş geri verme.'
          : '',
        kediBurada('8') ? `Kedi burada.${hafiza.kediAd ? ` Sen ona ${hafiza.kediAd} diyorsun.` : ''}` : '',
      );
    } else {
      sozYaz(
        'Boş daire',
        'Kiralık. Bir ampul, iki pencere, bir de duvara dayalı kapı. Zil tablosunda adı yazmayan tek yer.',
        kediBurada('8') ? 'Kedi her akşam yedi buçukta buraya uğruyor.' : '',
      );
    }

    return;
  }

  if (odak) {
    const k = KIM.filter((x) => SAKIN[x].daire === odak);
    const ev = evdekiler(odak);
    const l = [...new Set([...ev, ...k])].map(
      (x) => (k.length > 1 || ev.length > 1 ? `${SAKIN[x].ad}: ` : '') + madde(x, t).soz,
    );
    const ad = KEDI.adlar[odak];
    sozYaz(
      DAIRE[odak].ad,
      ...l,
      kediBurada(odak) && ad ? `Kedi de burada. ${ad[1]} ona ${ad[0]} diyor.` : '',
    );
    return;
  }

  if (an > vitrinSon || !vitrin || !konum[vitrin]?.gorunur) {
    const l = [...KIM, 'kedi'].filter((k) => k !== vitrin && konum[k]?.gorunur && konum[k].varis);
    const uyanik = l.filter((k) => !uyuyor(konum[k]));
    const h = uyanik.length > 1 ? uyanik : l;
    vitrin = h[Math.floor(Math.random() * h.length)] ?? 'zeki';
    vitrinSon = an + 8.5;
  }
  const e = madde(vitrin, t);
  sozYaz(vitrin === 'kedi' ? 'Kedi' : SAKIN[vitrin].ad, e.soz);
}

// ---- odaklanma ----
function odaklan(o) {
  if (kesinti && o !== 'merdiven') return;
  odak = o;
  document.body.classList.toggle('yakin', !!o);
  $('#don').hidden = !o || o === 'merdiven';
  $('#kagit').hidden = o !== '7';
  document.querySelectorAll('.etiket').forEach((e) => e.setAttribute('aria-current', e.dataset.d === o));
  if (o && DAIRE[o] && !(o === '8' && hafiza.ad)) {
    roman.ekle('bak', { kim: o === '8' ? '' : DAIRE[o].ad }, t);
  }
  kediFormu();
  kadraj();
}

function adlarYaz() {
  const el = $('#adlar');
  const n = hafiza.adlar.length;
  el.hidden = !n;
  if (!n) return;
  el.replaceChildren(
    `Kedinin ${n === 9 ? 'dokuz adı da sende' : `öğrendiğin ${n} adı`}: `,
    ...hafiza.adlar.flatMap((d, i) => {
      const b = document.createElement('b');
      b.textContent = KEDI.adlar[d][0];
      return i ? [', ', b] : [b];
    }),
    n === 9 ? (hafiza.kediAd ? '. Onuncusu senin.' : '. Onuncusunu sen koyacaksın.') : '.',
  );
}

function kediGor(d) {
  if (!KEDI.adlar[d] || hafiza.adlar.includes(d)) return;
  hafiza.adlar.push(d);
  sakla();
  adlarYaz();
  roman.ekle('kedi', { ad: KEDI.adlar[d][0] }, t);
  ses.miyav();
}

const kediFormu = () => {
  $('#kedi-form').hidden = !(
    odak === '8' &&
    !karsila &&
    hafiza.ad &&
    !hafiza.kediAd &&
    konum.kedi?.daire === '8' &&
    konum.kedi.varis
  );
};

$('#kedi-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const v = $('#kedi-ad').value.trim();
  if (!v) return;
  hafiza.kediAd = v;
  sakla();
  roman.ekle('kediad', { ad: v }, t);
  kediFormu();
  adlarYaz();
  soyle('kedi', 'Miyav.');
  setTimeout(() => birak('kedi'), 9000);
});

// ---- ziller ----
$('#zil-l').innerHTML =
  ['7', '8', '5', '6', '3', '4', '1', '2', 'K', 'Z']
    .filter((d) => d !== '8')
    .map(
      (d) =>
        `<li><button class="etiket" data-d="${d}">${d === 'Z' ? 'Bakkal' : d === 'K' ? 'Kapıcı' : `${d}  ${DAIRE[d].ad.replace(' Hanım', ' H.').replace(', ', ' ')}`}</button><button class="zil" data-d="${d}" aria-label="${DAIRE[d].ad} zili"></button></li>`,
    )
    .join('') + '<li id="sen-li"></li>';

let zilEl = {};

function senSatiri() {
  const li = $('#sen-li');

  if (hafiza.ad) {
    li.innerHTML =
      '<button class="etiket" data-d="8"></button><button class="zil" data-d="8" aria-label="Kendi zilin"></button>';
    li.firstChild.textContent = `8  ${hafiza.ad}`;
  } else {
    li.innerHTML =
      '<form style="display:contents"><input id="sen-ad" maxlength="12" autocomplete="off" aria-label="8 numara boş. Adını yaz" placeholder="8  adını yaz"><button class="zil" aria-label="Taşın"></button></form>';

    li.firstChild.addEventListener('submit', (e) => {
      e.preventDefault();
      const v = $('#sen-ad').value.trim();
      if (v) {
        tasin(v);
      } else {
        $('#sen-ad').focus();
        odaklan('8');
      }
    });
  }

  zilEl = Object.fromEntries([...document.querySelectorAll('.zil[data-d]')].map((e) => [e.dataset.d, e]));
}

const zilSay = {};

function zilCal(d) {
  ses.zil();
  if (kesinti) return;
  if (d === '8') {
    odaklan('8');
    soyle('sen', 'Evdeyim ya.');
    return;
  }
  const ev = evdekiler(d).filter((k) => SAKIN[k].daire === d);
  if (odak !== d) {
    odaklan(d);
  }
  const n = (zilSay[d] = (zilSay[d] ?? 0) + 1);
  const k = ev[n % ev.length] ?? ev[0];
  roman.ekle('zil', { kim: k ? SAKIN[k].ad : DAIRE[d].ad, uyku: !!k && uyuyor(konum[k]) }, t);
  if (!k) {
    duyur(DAIRE[d].ad, 'Kapıyı açan yok.', 4);
    const h = konum.kedi?.daire === d && konum.kedi.varis;
    if (h) {
      soyle('kedi', 'Miyav.');
    }
    return;
  }
  const l = ZIL[k][uyuyor(konum[k]) ? 0 : 1];
  soyle(k, l[(n - 1) % l.length]);
}

$('#zil-l').addEventListener('click', (e) => {
  const b = e.target.closest('button[data-d]');
  if (!b) return;
  if (b.classList.contains('zil')) {
    zilCal(b.dataset.d);
  } else {
    odaklan(odak === b.dataset.d ? null : b.dataset.d);
  }
});

// ---- taşınma ve komşular ----
let karsila = null;

function tasin(ad) {
  hafiza.ad = roman.ad = ad;
  sakla();
  roman.ekle('tasin', { ad }, t);
  senSatiri();
  if (kesinti) {
    kesintiBitir();
  }
  odaklan('8');
  gelsinler();
}

function gelsinler() {
  const uygun = KARSILAMA.filter(([k]) => konum[k]?.gorunur && !uyuyor(konum[k])).slice(0, 3);
  if (uygun.length < 2) {
    hafiza.bekleyen = true;
    sakla();
    setTimeout(
      () => soyle('sen', 'Kapının altında bir kâğıt var: “Geç oldu, sabah uğrarız. Hoş geldin.”', 7),
      900,
    );
    return;
  }
  hafiza.bekleyen = false;
  karsila = { l: uygun, i: 0, son: 0, konustu: false };
  uygun.forEach(([k], i) => gonder(k, yer(`8:hos${i + 1}`), 'el', 5.2 + i * 0.4));
  gonder('kedi', yer('8:kedi'), 'otur', 4.2);
}

function karsilamaIsle() {
  if (!karsila) {
    if (
      hafiza.bekleyen &&
      odak === '8' &&
      KARSILAMA.filter(([k]) => konum[k]?.gorunur && !uyuyor(konum[k])).length >= 2
    ) {
      gelsinler();
    }
    return;
  }

  if (an < karsila.son) return;
  if (karsila.i >= karsila.l.length) {
    karsila.l.forEach(([k]) => birak(k));
    karsila = null;
    if (hafiza.kediAd) {
      birak('kedi');
    }
    return;
  }
  const [k, s, h] = karsila.l[karsila.i];
  if (!konum[k].varis) return;
  karsila.son = an + soyle(k, s.replaceAll('{ad}', hafiza.ad), 2.6 + s.length * 0.055) + 0.3;
  if (h && !hafiza.hediye.includes(h)) {
    hafiza.hediye.push(h);
    sakla();
  }
  gorev[k].poz = 'ayakta';
  karsila.i++;
}

// ---- elektrik kesintisi ----
let kesinti = null;

const DIZIL = {
  zeki: [1, -1.15],
  sati: [1, -0.4],
  nermin: [1, 0.4],
  kemal: [1, 1.15],
  derya: [2, -1.2],
  can: [2, -0.55],
  orhan: [2, 0.35],
  elif: [2, 1.15],
  mina: [3, -1.15],
  yusuf: [3, -0.45],
  tarik: [3, 0.4],
  sen: [3, 1.15],
  kedi: [2, -0.1],
};

function kesintiBaslat() {
  ses.salter();
  karsila = null;
  roman.ekle('salter', {}, t);
  kesinti = { i: 0, son: an + 1.5, bas: an };
  $('#salter').setAttribute('aria-pressed', 'true');
  $('#salter').textContent = 'Şalteri kaldır';

  for (const k of TUM) {
    if (k === 'sen' && !hafiza.ad) continue;
    const [kat, x] = DIZIL[k];
    gonder(
      k,
      { tur: 'merdiven', k: kat, x, y: kat * KH, z: k === 'kedi' ? 3.95 : 3.3, r: -x * 0.35, h: 0 },
      k === 'kedi' ? 'otur' : 'mum',
      5.4,
    );
  }

  odaklan('merdiven');
}

function kesintiBitir() {
  if (!kesinti) return;
  const bitti = kesinti.i >= KESINTI.length;
  kesinti = null;
  ses.salter();
  $('#salter').setAttribute('aria-pressed', 'false');
  $('#salter').textContent = 'Şalteri indir';
  balonSon = 0;
  Object.keys(gorev).forEach((k) => birak(k));
  odaklan(null);
  if (bitti) {
    duyur('Işıklar geldi', 'Herkes kaldığı yere döndü. 7 numaradaki kâğıtta yeni bir satır var.', 14);
  }
}

$('#salter').onclick = () => (kesinti ? kesintiBitir() : kesintiBaslat());

function kesintiIsle() {
  if (!kesinti || an < kesinti.son) return;
  if (kesinti.i >= KESINTI.length) {
    kesintiBitir();
    return;
  }
  const [k, s] = KESINTI[kesinti.i];
  if (!konum[k]?.varis && an - kesinti.bas < 14) return;
  kesinti.son = an + soyle(k, s) + 0.25;
  kesinti.i++;
}

// ---- Tarık'ın kâğıdı ----
const kagit = $('#roman');
let selam = 0;

$('#kagit').onclick = () => {
  roman.ekle('oku', {}, t);
  $('#roman-m').replaceChildren(
    ...roman.metin(t).map((s) => {
      const p = document.createElement('p');
      p.textContent = s;
      return p;
    }),
  );
  kagit.showModal();
  const s = kagit.querySelector('.sayfa');
  s.scrollTop = s.scrollHeight;
};

$('#roman-k').onclick = () => kagit.close();

kagit.addEventListener('close', () => {
  if (konum.tarik?.gorunur && konum.tarik.daire === '7' && !uyuyor(konum.tarik)) {
    selam = an + 5.5;
    soyle('tarik', hafiza.ad ? `Okudun mu ${hafiza.ad}?` : 'Seni görüyorum.', 4.5);
  }
});

// ---- girdiler ----
const zaman = $('#zaman');

zaman.addEventListener('input', () => {
  const h = +zaman.value;
  const g = ((t % GUN) + GUN) % GUN;
  const f = h - g;
  if (kesinti) {
    kesintiBitir();
  }
  kediSal();
  kipSec('serbest');
  tH = t + f;
  roman.ekle('sar', {}, tH);
});

$('#simdi').onclick = () => {
  if (kesinti) {
    kesintiBitir();
  }
  kipSec('donus');
  const n = simdiDk();
  tH = Math.round((t - n) / GUN) * GUN + n;
};

$('#oynat').onclick = () => {
  if (kesinti) {
    kesintiBitir();
  }
  if (kip !== 'oyna') {
    tH = t;
  }
  kipSec(kip === 'oyna' ? 'serbest' : 'oyna');
};

$('#don').onclick = () => odaklan(null);

$('#ses').onclick = (e) => {
  const b = e.currentTarget;
  if (ses.acik) {
    ses.kapat();
  } else {
    ses.ac();
  }
  b.setAttribute('aria-pressed', ses.acik);
  b.textContent = ses.acik ? 'Sesi kapat' : 'Sesi aç';
};

addEventListener(
  'wheel',
  (e) => {
    if (kagit.open || e.ctrlKey) return;
    const d = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
    sar(kis(d * (e.deltaMode ? 16 : 1), -160, 160) * 0.22);
  },
  { passive: true },
);

addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !kagit.open) {
    if (kesinti) {
      kesintiBitir();
    } else {
      odaklan(null);
    }
  }
});

const tuval = $('#sahne');
let bas = null;

const isin = new THREE.Raycaster();
const nk = new THREE.Vector2();
const duzlem = new THREE.Plane(new THREE.Vector3(0, 0, 1), -DR);
const vur = new THREE.Vector3();

const odaBul = (x, y) => {
  nk.set((x / ekran.w) * 2 - 1, 1 - (y / ekran.h) * 2);
  isin.setFromCamera(nk, kam);
  if (!isin.ray.intersectPlane(duzlem, vur)) return null;
  const k = Math.floor(vur.y / KH);
  if (k < 0 || k >= KAT || Math.abs(vur.x) > ME / 2 + DV + OE || Math.abs(vur.x) < ME / 2) return null;
  return Object.keys(DAIRE).find((d) => DAIRE[d].kat === k && DAIRE[d].yan === (vur.x < 0 ? 'sol' : 'sag'));
};

tuval.addEventListener('pointerdown', (e) => {
  bas = { x: e.clientX, y: e.clientY, s: 0, sy: e.clientY };
  tuval.setPointerCapture(e.pointerId);
});

let imlecX = 0;

addEventListener(
  'pointermove',
  (e) => {
    kaymaH.set((e.clientX / ekran.w) * 2 - 1, (e.clientY / ekran.h) * 2 - 1);
    imlecX = e.clientX;
    if (bas) {
      const d = e.clientY - bas.sy;
      bas.s += Math.abs(d) + Math.abs(e.movementX || 0);
      bas.sy = e.clientY;
      if (bas.s > 9) {
        sar(-d * 1.5);
      }
    }
  },
  { passive: true },
);

tuval.addEventListener('pointerup', (e) => {
  const b = bas;
  bas = null;
  if (!b || b.s > 9 || kesinti) return;
  const c = bebek.kedi.g.position;
  const [cx, cy] = ekrana(c.x, c.y + 0.2, c.z);
  if (bebek.kedi.g.visible && Math.hypot(cx - e.clientX, cy - e.clientY) < (odak ? 46 : 20)) {
    odaklan('kedi');
    if (konum.kedi.daire) {
      kediGor(konum.kedi.daire);
    }
    soyle('kedi', 'Miyav.', 1.4);
    return;
  }
  const o = odaBul(e.clientX, e.clientY);
  if (kaba && o === '8' && odak === '8') return; // kendi evinde dokunmak yürümektir
  odaklan(o && o !== odak ? o : null);
});

tuval.addEventListener('pointercancel', () => {
  bas = null;
});
addEventListener('resize', boyut);

// ---- gün şeridi ----
{
  const a = new THREE.Color();
  const b = new THREE.Color();
  const r = [];

  for (let s = 0; s <= 24; s++) {
    gokRenk(s, a, b);
    r.push(`#${a.lerp(b, 0.45).getHexString()} ${((s / 24) * 100).toFixed(1)}%`);
  }
  $('#serit-gok').style.background = `linear-gradient(90deg, ${r.join(', ')})`;
  $('#serit-s').innerHTML = [3, 6, 9, 12, 15, 18, 21]
    .map(
      (s) =>
        `<i class="${s > 5 && s < 19 ? 'g' : ''}" style="left:${(s / 24) * 100}%">${String(s).padStart(2, '0')}</i>`,
    )
    .join('');
}

// ---- döngü ----
let an = 0;
let once = 0;
let oncekiT = t;
let acilis = null;
let saatSon = '';

const isikD = new Float32Array(15);
const tvD = new Float32Array(15);
const senX = { x: 0, y: 0 };

const cA = new THREE.Color();
const cB = new THREE.Color();
const cL = new THREE.Color();

const odaNo = (d) => DAIRE[d].kat * 3 + (DAIRE[d].yan === 'sol' ? 0 : 2);

function kare(ms) {
  const s = ms / 1000;
  const dt = Math.min(0.05, s - once || 0.016);
  once = s;
  an += dt;

  // Zaman
  if (acilis) {
    acilis.g += dt / acilis.sure;
    const k = kis(acilis.g);
    t = acilis.a + (acilis.b - acilis.a) * (1 - (1 - k) ** 2.6);

    if (k >= 1 || kip !== 'acilis') {
      if (kip === 'acilis') {
        t = simdiDk();
        kipSec('canli');

        if (hafiza.ad) {
          duyur(
            `Hoş geldin ${hafiza.ad}`,
            gunler >= 1
              ? `${gunler} gündür yoktun. ${hafiza.hediye.includes('cicek') ? 'Çiçeğini Orhan Bey suladı.' : 'Kapını Satı Hanım yokladı.'}`
              : 'Evin bıraktığın gibi.',
            9,
          );
        } else {
          duyur(
            'Tesadüf Apartmanı',
            'Burada saat seninkiyle aynı. Kaydırırsan gün döner. Bir daireye dokunursan içeri bakarsın.',
            12,
          );
        }
      }

      acilis = null;
      oncekiT = t;
    }
  } else if (kesinti) {
    /* karanlıkta zaman durur */
  } else if (kip === 'canli') {
    t = simdiDk();
  } else {
    if (kip === 'oyna') {
      tH += dt * 7;
    } else if (kip === 'serbest') {
      tH += dt * 0.5;
    }
    t += (tH - t) * (1 - Math.exp(-dt * 7));
    if (kip === 'donus' && Math.abs(tH - t) < 0.6) {
      kipSec('canli');
    }
  }

  let fark = Math.abs(t - oncekiT);
  if (fark > GUN / 2) {
    fark = 0;
  }
  oncekiT = t;
  hiz += (Math.max(1 / 60, fark / dt) - hiz) * (1 - Math.exp(-dt * 5));

  // Işık
  const g = gunes(t);
  const gece = 1 - g.isik;
  gokRenk(g.s, gok.u.a.value, gok.u.b.value);
  gok.u.uGece.value = yum((gece - 0.35) / 0.5);
  gok.u.uS.value = g.s;
  gok.u.uT.value = azHareket ? 0 : an;
  ortak.uGok.value.copy(gok.u.a.value).lerp(gok.u.b.value, 0.55).multiplyScalar(0.95);
  cB.set('#ff9a5a').lerp(cA.set('#fff1d6'), yum(g.yuk * 1.5));
  gunIsigi.color.copy(cB).lerp(cA.set('#7d8fe0'), yum((gece - 0.6) / 0.4));
  gunIsigi.intensity = g.isik * 2.7 + gece * 0.42;
  const yon = gece > 0.85 ? -0.35 : kis(g.yon, -0.85, 0.85);
  gunIsigi.position.set(yon * 26, 8 + 12 + Math.max(0.1, g.yuk) * 13, 34);
  kubbe.color.copy(gok.u.a.value).lerp(cA.set('#fff'), 0.35 + g.isik * 0.3);
  kubbe.groundColor.copy(gok.u.b.value).lerp(cA.set('#b89a86'), g.isik * 0.6);
  kubbe.intensity = 0.62 + g.isik * 1.5;
  if (kesinti) {
    kubbe.intensity *= 0.6;
  }
  const sokakI = kesinti ? 0 : yum((gece - 0.35) / 0.4);
  ortak.uSokak.value += (sokakI - ortak.uSokak.value) * (1 - Math.exp(-dt * 6));

  // İnsanlar ve kedi
  const dolu = new Uint8Array(15);
  const uyku = new Uint8Array(15);
  const mum = Array.from({ length: 5 }, () => [0, 0]);

  TUM.forEach((k, i) => {
    const b = bebek[k];
    let d;

    if (k === 'sen') {
      if (!hafiza.ad) {
        b.g.visible = false;
        konum.sen = { gorunur: false };
        return;
      }
      if (gorev.sen) {
        d = kimNerede('sen', dt);
      }

      if (!gorev.sen) {
        // kendi dairende imleci izlersin
        const Y = yer('8:sen');
        senX.h =
          odak === '8'
            ? kis(
                (((imlecX / ekran.w) * 2 - 1) * bak.b * ekran.w) / ekran.h / 2 + bak.x,
                ortaX.sag - 3.2,
                ortaX.sag + 3.2,
              )
            : Y.x;
        if (karsila) {
          senX.h = Y.x;
        }
        senX.x = senX.x || Y.x;

        const f = senX.h - senX.x;
        const v = kis(f, -2.4 * dt, 2.4 * dt);
        const yur = Math.abs(f) > 0.12;

        if (yur) {
          senX.x += v;
          senX.y += Math.abs(v);
        }

        d = {
          x: senX.x,
          y: Y.y,
          z: 2.0,
          r: yur ? Math.sign(f) * 1.5 : karsila ? -0.9 : 0.05,
          h: 0,
          poz: yur ? 'yuru' : 'ayakta',
          yurudu: senX.y,
          varis: true,
          gorunur: true,
          daire: '8',
          tur: 'oda',
        };
      }
    } else {
      d = kimNerede(k, dt);
    }

    let { x, y, z, r } = d;
    const p = konum[k];
    if (p?.gx !== undefined && Math.hypot(p.gx - x, p.gy - y, p.gz - z) < 3.2) {
      const q = 1 - Math.exp(-dt * 16);
      x = p.gx + (x - p.gx) * q;
      y = p.gy + (y - p.gy) * q;
      z = p.gz + (z - p.gz) * q;
    }
    if (k === 'tarik' && an < selam) {
      r = 0.25;
      d = { ...d, poz: d.h ? 'oturur' : 'el' };
    }
    let a = r - (p?.gr ?? r);
    a = Math.atan2(Math.sin(a), Math.cos(a));
    const gr = (p?.gr ?? r) + a * (1 - Math.exp(-dt * 10));
    konum[k] = { ...d, gx: x, gy: y, gz: z, gr };
    b.g.visible = d.gorunur;
    b.g.position.set(x, y + (k === 'kedi' && d.varis ? (d.h ?? 0) : 0), z);
    b.g.rotation.y = gr;
    const kalk = d.poz === 'yatar' || (k === 'kedi' && d.h);
    ayak.A.setXYZW(i, x, d.gorunur && !kalk ? y : -50, z, 0);
    if (!d.gorunur) return;
    let poz = d.poz;
    if (kesinti && k !== 'kedi' && poz === 'yuru') {
      poz = 'yuru';
    }
    if (k === 'kedi') {
      b.durus(poz, azHareket ? 0 : an, dt, d.yurudu);
    } else {
      b.durus(poz, d.h ?? 0, azHareket ? i : an, i * 0.37, dt, d.yurudu / b.olcek);
    }
    if (k === 'kedi') return;

    if (kesinti) {
      const n = Math.floor((y + 0.4) / KH);
      if (n < 5 && Math.abs(x) < 1.8) {
        mum[n][0]++;
        mum[n][1] += x;
      } else if (n < 5 && y < KAT * KH - 1) {
        dolu[n * 3 + (x < 0 ? 0 : 2)] = 1;
      }
    } else if (d.varis && d.daire) {
      if (uyuyor(d)) {
        uyku[odaNo(d.daire)] = 1;
      } else {
        dolu[odaNo(d.daire)] = 1;
      }
    } else if (Math.abs(x) < 1.8 && z < DR && y < KAT * KH - 0.5) {
      dolu[Math.floor((y + 0.2) / KH) * 3 + 1] = 1;
    }
  });

  ayak.A.needsUpdate = true;

  // Lambalar
  const alaca = yum((gece - 0.12) / 0.4);

  for (let o = 0; o < 15; o++) {
    const kat = Math.floor(o / 3);
    const y = o % 3;
    const d = y === 1 ? null : Object.keys(DAIRE).find((q) => odaNo(q) === o);

    let h;
    let renk = '#ffdca8';
    const u = ortak.uLamba.value[o];

    if (y === 1) {
      h = kesinti ? (mum[kat][0] ? 0.55 + mum[kat][0] * 0.09 : 0) : alaca * (dolu[o] ? 1.1 : 0.32);
      u.set(0, kat * KH + 2.45, 3.0);
      if (kesinti) {
        u.set(mum[kat][0] ? mum[kat][1] / mum[kat][0] : 0, kat * KH + 1.25, 3.75);
        renk = '#ff9d45';
      }
    } else {
      const [lx, ly, lz, lr] = LAMBA[d];
      const m = DAIRE[d].yan === 'sag' ? -1 : 1;
      u.set(ortaX[DAIRE[d].yan] + lx * m, kat * KH + ly, lz);
      renk = lr;
      h = kesinti ? (dolu[o] ? 0.16 : 0) : dolu[o] ? 0.12 + alaca * 1.18 : uyku[o] ? 0.05 * alaca : 0.015;
      if (d === '8' && !hafiza.ad) {
        h = konum.kedi?.daire === '8' ? 0.35 * alaca : 0;
      }
      const tv =
        !kesinti &&
        ((d === '2' && konum.kemal?.daire === '2' && madde('kemal', t).soz.includes('belgesel')) ||
          (d === '4' &&
            konum.orhan?.daire === '4' &&
            konum.orhan.varis &&
            madde('orhan', t).yer.x === yer('4:koltuk').x));
      tvD[o] +=
        ((tv ? 0.75 + 0.25 * Math.sin(an * 7.3) * Math.sin(an * 3.1) : 0) - tvD[o]) *
        (1 - Math.exp(-dt * 12));
      const z = zilEl[d];
      if (z) {
        z.classList.toggle('yanik', !kesinti && !!dolu[o]);
      }
    }

    isikD[o] += (h - isikD[o]) * (1 - Math.exp(-dt * (kesinti ? 14 : 7)));
    const f = kesinti ? 0.9 + 0.1 * Math.sin(an * 11 + o * 2) * Math.sin(an * 6.3 + o) : 1;
    cL.set(renk);
    ortak.uRenk.value[o].set(cL.r, cL.g, cL.b).multiplyScalar(isikD[o] * f * 1.5);
    ortak.uTv.value[o] = tvD[o];
  }

  ortak.uElek.value = kesinti ? 0 : 1;
  tabela.material.color.setRGB(1, 0.32, 0.2).lerp(cA.set('#c92f18'), g.isik);
  if (kesinti) {
    tabela.material.color.multiplyScalar(0.3);
  }

  // Taksi: Kemal evdeyken kapıda
  const ev = konum.kemal && madde('kemal', t).yer.tur !== 'sokak';
  taksi.tx = (taksi.tx ?? 8.2) + ((ev ? 8.2 : 46) - (taksi.tx ?? 8.2)) * (1 - Math.exp(-dt * 1.6));
  taksi.position.set(taksi.tx, -0.15, 8.4);
  parca.esya.visible = !!hafiza.ad;
  for (const h of ['asure', 'cicek', 'ekmek']) {
    parca[h].visible = !!hafiza.ad && hafiza.hediye.includes(h);
  }

  karsilamaIsle();
  kesintiIsle();
  if (odak && DAIRE[odak] && kediBurada(odak)) {
    kediGor(odak);
  }
  kediFormu();
  anlat();

  // Kamera
  if (odak === 'kedi') {
    kadraj();
  }
  const kk = 1 - Math.exp(-dt * (azHareket ? 30 : 3.6));
  for (const q of ['x', 'y', 'b']) {
    bak[q] += (bakH[q] - bak[q]) * kk;
  }
  kayma.lerp(kaymaH, 1 - Math.exp(-dt * 3));
  const uz = bak.b / 2 / Math.tan((kam.fov / 2) * (Math.PI / 180));
  const px = azHareket || kaba ? 0 : kayma.x * uz * 0.055;
  const py = azHareket || kaba ? 0 : -kayma.y * uz * 0.03;
  kam.position.set(bak.x + px, bak.y + uz * 0.055 + py, DR + uz);
  kam.near = Math.max(1, uz * 0.3);
  kam.lookAt(bak.x, bak.y, DR * 0.75);
  kam.updateProjectionMatrix();
  kam.updateMatrixWorld();

  // Yazılar
  const ys = yaz(t);
  if (ys !== saatSon) {
    saatSon = ys;
    $('#saat-y').textContent = ys;
    if (document.activeElement !== zaman || kip !== 'serbest') {
      zaman.value = Math.floor(((t % GUN) + GUN) % GUN);
    }
    zaman.setAttribute('aria-valuetext', ys);
    document.documentElement.style.setProperty('--yazi', g.s > 7 && g.s < 17.6 ? '#191430' : '#fff');
  }

  if (balonKim && an < balonSon && konum[balonKim]?.gorunur) {
    const p = bebek[balonKim].g.position;
    const yat = konum[balonKim].poz === 'yatar' || konum[balonKim].poz === 'yerde';
    const bo =
      balonKim === 'kedi'
        ? 0.55
        : yat
          ? (konum[balonKim].h ?? 0) + 0.75
          : (konum[balonKim].h ? 1.75 : 2.0) * (bebek[balonKim].olcek * 0.8 + 0.2);
    const [x, y] = ekrana(p.x, p.y + bo, p.z);
    const w = balon.offsetWidth;
    const l = kis(x - w / 2, 10, ekran.w - w - 10);
    balon.style.setProperty('--uc', `${kis(x - l, 16, w - 16)}px`);
    balon.style.transform = `translate(${l}px, ${Math.max(8, y - balon.offsetHeight - 10)}px)`;
  } else if (balonKim) {
    balonKim = null;
    balon.classList.remove('acik');
  }

  const isr = $('#isaret');
  const v = !odak && !kesinti && !(ozel && an < ozel.son) && kip !== 'acilis' && konum[vitrin]?.gorunur;
  isr.classList.toggle('acik', !!v);
  if (v) {
    const p = bebek[vitrin].g.position;
    const [x, y] = ekrana(
      p.x,
      p.y + (vitrin === 'kedi' ? 0.6 : konum[vitrin].poz === 'yatar' ? 1.2 : 2.0),
      p.z,
    );
    isr.style.transform = `translate(${x - 8}px, ${y - 14 + Math.sin(an * 3) * 2}px)`;
  }

  // Sesler: yakındaysan duyarsın
  const yak = (d) => (odak === d ? 1 : !odak ? 0.32 : 0.12);
  ses.isle({
    piyano: !kesinti && konum.nermin?.poz === 'piyano' ? Math.max(yak('1'), odak === '3' ? 0.6 : 0) : 0,
    daktilo: !kesinti && konum.tarik?.poz === 'yazar' ? yak('7') : 0,
    supurge: [konum.sati, konum.zeki].some((k) => k?.poz === 'supurur') ? 0.6 : 0,
  });
  cizer.render(sahne, kam);
}

senSatiri();
adlarYaz();
boyut();
Object.assign(bak, bakH);
roman.ekle('geldi', {}, simdiDk());
sakla();
addEventListener('pagehide', sakla);

document.addEventListener('visibilitychange', () => {
  if (ses.acik) {
    if (document.hidden) {
      ses.c.suspend();
    } else {
      ses.c.resume();
    }
  }
});

if (azHareket) {
  kipSec('canli');
} else {
  const n = simdiDk();
  acilis = { a: n - 15 * 60, b: n, g: 0, sure: 7 };
  t = acilis.a;
  oncekiT = t;
  kipSec('acilis');
}

if (import.meta.env.DEV) {
  window.__apt = {
    git: (s) => {
      acilis = null;
      kipSec('serbest');
      t = tH = oncekiT = s * 60;
      hiz = 1 / 60;
    },

    odaklan,
    tasin,
    kesintiBaslat,
    konum,
    get t() {
      return t;
    },
    get kip() {
      return kip;
    },
  };
}

cizer.setAnimationLoop(kare);
