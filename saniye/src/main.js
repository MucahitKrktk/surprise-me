// Saniye: tek bir saniyenin içindeki dünyaları kaydırmaya bağlar
import '@fontsource/yeseva-one';
import '@fontsource-variable/bodoni-moda';
import '@fontsource/titan-one';
import '@fontsource-variable/grenze-gotisch';
import '@fontsource/barlow-condensed/700.css';
import '@fontsource/tilt-neon';
import '@fontsource-variable/unbounded';
import '@fontsource-variable/hanken-grotesk';
import '@fontsource-variable/martian-mono';

import './stil.css';
import * as THREE from 'three';
import { DUNYALAR, KAPAK, TOPLAM, konum, yer, sureYaz } from './yolculuk.js';
import { ara, kis } from './dunya/ortak.js';
import { Ebru, BOYA } from './dunya/ebru.js';
import { Goz } from './dunya/goz.js';
import { Sut } from './dunya/sut.js';
import { Yildirim } from './dunya/yildirim.js';
import { Cam } from './dunya/cam.js';
import { Isik } from './dunya/isik.js';
import { Molekul } from './dunya/molekul.js';
import { Zihin } from './bot/zihin.js';
import { Beden } from './bot/beden.js';
import { Ses } from './ses.js';

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const az = matchMedia('(prefers-reduced-motion: reduce)');
const tuval = $('#gl');
const kok = document.documentElement;
history.scrollRestoration = 'manual';
const ciz = new THREE.WebGLRenderer({ canvas: tuval, antialias: true, powerPreference: 'high-performance' });
ciz.toneMapping = THREE.NoToneMapping;
const N = DUNYALAR.length;
const SINIF = [Ebru, Goz, Sut, Yildirim, Cam, Isik, Molekul];
const dunyalar = [];
const al = (i) => (dunyalar[i] ??= new SINIF[i](ciz));
const ses = new Ses();

let W = 1;
let H = 1;
let y = 0;
let hedef = 0;
let t = 0;
let son = performance.now();
let simdi = { dunya: -1, p: 0 };
let onceki = -2;
let dur = 0;

const b = { en: 1, t: 0, dt: 0.016, pxH: 900, kay: { x: 0, y: 0 }, fare: { x: 0, y: 0 }, oyna: null };
const fare = { x: 0, y: 0, var: false };
const olcek = DUNYALAR.map((d, i) => ([2, 5].includes(i) ? 0.8 : 1));

const anlar = $$('.dunya').map((s) =>
  [...s.querySelectorAll('.an')].map((el) => ({
    el,
    bas: +el.dataset.bas,
    son: +el.dataset.son,
    yan: el.classList.contains('sol') ? 1 : el.classList.contains('sag') ? -1 : 0,
  })),
);

function boyutla() {
  const eski = H;
  W = innerWidth;
  H = innerHeight;
  b.en = W / H;

  $('#yol').style.height = `${(TOPLAM + 1) * H}px`;
  if (eski > 1 && eski !== H) {
    scrollTo({ top: (scrollY / eski) * H, behavior: 'instant' });
  }
  oran = 0;
  noktaOlc();
}

let oran = 0;

function noktaOlc() {
  al(0).nokta = [...$('#uc').children].map((i) => {
    const r = i.getBoundingClientRect();
    return [(r.left + r.width / 2 - W / 2) / H, -(r.top + r.height / 2 - H / 2) / H, r.width / 2 / H];
  });
}

addEventListener('resize', boyutla);

document.fonts.ready.then(() => {
  const k = $('#kapak');
  k.style.transform = '';
  noktaOlc();
});

// Kaydırma ve gezinme
const git = (i, sonra) => {
  const h = yer(i) * H;
  const uz = Math.abs(i - simdi.dunya);

  if (uz > 1 || az.matches) {
    perde = 1;
    setTimeout(
      () => {
        scrollTo({ top: h, behavior: 'instant' });
        y = hedef = h / H;
      },
      az.matches ? 0 : 180,
    );
  } else {
    scrollTo({ top: h, behavior: 'smooth' });
  }

  if (sonra) {
    setTimeout(() => eylem({ tur: sonra }), 1300);
  }
};

let perde = 0;
const gez = $('#gezgin');

DUNYALAR.forEach((d, i) => {
  const e = document.createElement('button');
  e.type = 'button';
  e.innerHTML = `<span>${d.ad}</span>`;
  e.onclick = () => git(i);
  gez.append(e);
});

$('#bastan').onclick = () => {
  baslangic = performance.now();
  gorulen.clear();
  git(-1);
};

// İşaretçi: her dünyada başka işe yarar
const yerel = (e) => [(e.clientX - W / 2) / H, -(e.clientY - H / 2) / H];

let bas = null;
let sonXY = null;
let renk = 2;

addEventListener('pointermove', (e) => {
  fare.x = (e.clientX / W) * 2 - 1;
  fare.y = -(e.clientY / H) * 2 + 1;
  fare.var = true;

  if (!bas) return;
  const [x, q] = yerel(e);
  const dx = x - sonXY[0];
  const dy = q - sonXY[1];

  if (simdi.dunya === 0 && Math.hypot(dx, dy) > 0.035) {
    al(0).cek(sonXY[0], sonXY[1], dx * 0.8, dy * 0.8);
    sonXY = [x, q];
    bas.surdu = true;
  }
  if (simdi.dunya === 6) {
    al(6).donH = dx * 22;
    al(6).don += dx * 2.2;
    sonXY = [x, q];
    bas.surdu = true;
  }
});

tuval.addEventListener('pointerdown', (e) => {
  bas = { surdu: false, x: e.clientX, y: e.clientY };
  sonXY = yerel(e);
  fare.x = (e.clientX / W) * 2 - 1;
  fare.y = -(e.clientY / H) * 2 + 1;
});

addEventListener('pointerup', (e) => {
  if (!bas) return;
  const k = bas;
  bas = null;
  if (k.surdu || Math.hypot(e.clientX - k.x, e.clientY - k.y) > 9) return;
  const [x, q] = yerel(e);

  switch (simdi.dunya) {
    case 0:
      al(0).damlat(x, q, renk);
      ses.cal('damla');
      break;
    case 1:
      al(1).kirp = 1;
      ses.cal('kirp');
      break;
    case 2:
      oynat(2, 1.9);
      break;
    case 3:
      fare.x = (e.clientX / W) * 2 - 1;
      oynat(3, 1.7);
      break;
    case 4:
      if (al(4).isinVur((e.clientX / W) * 2 - 1, -(e.clientY / H) * 2 + 1)) {
        oynat(4, 3.4, 0.17);
      }
      break;
    case 5:
      al(5).cak(x, q, b);
      ses.cal('isik');
      break;
    case 6:
      eylem({ tur: 'foton' });
      break;
  }
});

addEventListener('pointercancel', () => {
  bas = null;
});

// Bir dünyanın zamanını kaydırmadan bağımsız baştan oynat
let oyun = null;
const oynat = (d, sure, ilk = 0) => {
  oyun = { d, t: ilk * sure, sure, son: ilk };
};
$('#sut-zaman').oninput = (e) => {
  oyun = { d: 2, sabit: +e.target.value };
};
$('#cam-zaman').oninput = (e) => {
  oyun = { d: 4, sabit: +e.target.value };
};
$('#dusur').onclick = () => oynat(3, 1.7);
$('#foton').onclick = () => eylem({ tur: 'foton' });

BOYA.slice(0, 7).forEach((r, i) => {
  const e = document.createElement('button');
  e.type = 'button';
  e.style.setProperty('--r', r);
  e.ariaLabel = ['Siyah', 'Lacivert', 'Kırmızı', 'Sarı', 'Yeşil', 'Krem', 'Açık mavi'][i];
  e.ariaPressed = i === renk;
  e.onclick = () => {
    renk = i;
    [...$('#boyalar').children].forEach((k, j) => {
      k.ariaPressed = j === i;
    });
  };
  $('#boyalar').append(e);
});

$('#temizle').onclick = () => {
  al(0).el.length = 0;
};

$('#lamba').onclick = (e) => {
  const g = al(1);
  g.isik = g.isik ? 0 : 1;
  e.target.ariaPressed = !!g.isik;
  e.target.textContent = g.isik ? 'Işığı çek' : 'Işık tut';
};

let bakis = 0;
let bakisSon = 0;

$('#bakis').onclick = (e) => {
  const g = al(1);
  if (!bakis) {
    bakis = performance.now();
    bakisSon = 11000 + Math.random() * 16000;
    e.target.textContent = 'Kırptım';
    soyle('Başladı. Ben hakemim.', 'saskin');
    return;
  }

  const s = (performance.now() - bakis) / 1000;
  bakis = 0;
  e.target.textContent = 'Bir daha';
  g.kirp = 1;
  soyle(
    `${s.toLocaleString('tr', { maximumFractionDigits: 1 })} saniye dayandın. ${s < 4 ? 'Bu kadarını hapşırırken de yaparsın.' : 'Ortalaman 3–4 saniye, iyiymiş.'}`,
    'gulen',
  );
};

// Şey
let hafiza = {};

try {
  hafiza = JSON.parse(localStorage.getItem('sey') || '{}');
} catch {
  /* boş */
}

const zihin = new Zihin({ hafiza });
const beden = new Beden($('#sey canvas'));
const balon = $('#balon');
const sohbet = $('#sohbet');
const akis = $('#akis');

let balonT = 0;

function soyle(m, sekil = 'yuz') {
  beden.ol(sekil, 5);
  ses.cal('sey');
  if (!sohbet.hidden) {
    yaz(m);
    return;
  }
  balon.textContent = m;
  balon.classList.add('acik');
  clearTimeout(balonT);
  balonT = setTimeout(() => balon.classList.remove('acik'), 2600 + m.length * 45);
}

const yaz = (m, k = '') => {
  const p = document.createElement('p');
  p.textContent = m;
  p.className = k;
  akis.append(p);
  akis.scrollTop = 1e6;
};

function onerileriBas(l) {
  const o = $('#oneriler');
  o.replaceChildren(
    ...l.map((m) => {
      const e = document.createElement('button');
      e.type = 'button';
      e.textContent = m;
      e.onclick = () => sor(m);
      return e;
    }),
  );
  akis.scrollTop = 1e6;
}

function sor(m) {
  if (!m.trim()) return;
  yaz(m, 'ben');
  const y0 = zihin.yanitla(m, { dunya: simdi.dunya });
  beden.ol('bekle');

  setTimeout(
    () => {
      yaz(y0.metin);
      beden.ol(y0.sekil, 6);
      ses.cal('sey');
      onerileriBas(y0.oneriler);
      if (y0.eylem) {
        eylem(y0.eylem);
      }
    },
    az.matches ? 60 : 420,
  );
}

function eylem(e) {
  if (e.tur === 'git') {
    if (W < 761) {
      kapat();
    }
    git(e.dunya, e.sonra);
  } else if (e.tur === 'ses') {
    sesAc(e.acik);
  } else if (e.tur === 'hatirla') {
    try {
      localStorage.setItem('sey', JSON.stringify(zihin.hafiza));
    } catch {
      /* boş */
    }
  } else if (e.tur === 'dur') {
    dur = 1;
  } else if (e.tur === 'kirp') {
    al(1).kirp = 1;
    ses.cal('kirp');
  } else if (e.tur === 'dusur') {
    oynat(3, 1.7);
  } else if (e.tur === 'kir') {
    al(4).vur(Math.random() * 6.28, 0.3 + Math.random() * 0.9);
    oynat(4, 3.4, 0.1);
  } else if (e.tur === 'foton') {
    al(6).foton();
    ses.cal('foton');
    setTimeout(() => ses.cal('don'), 950);
  }
}

const kapat = () => {
  sohbet.hidden = true;
  $('#sey').ariaExpanded = 'false';
};

$('#sey').onclick = () => {
  if (!sohbet.hidden) return kapat();
  sohbet.hidden = false;
  $('#sey').ariaExpanded = 'true';
  balon.classList.remove('acik');
  if (!akis.children.length) {
    yaz(hafiza.ad ? `Şey… ${hafiza.ad}, sen miydin?` : 'Şey… merhaba. Ben o üç noktayım.');
  }
  onerileriBas(zihin.oneriler(simdi.dunya));
  beden.ol('gulen', 3);
  if (matchMedia('(pointer: fine)').matches) {
    $('#soru').focus();
  }
};

$('#sohbet-kapat').onclick = () => {
  kapat();
  $('#sey').focus();
};

addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !sohbet.hidden) {
    kapat();
    $('#sey').focus();
  }
});

$('#sor').onsubmit = (e) => {
  e.preventDefault();
  sor($('#soru').value);
  $('#soru').value = '';
};

const sesAc = (v) => {
  ses.ac(v);
  $('#ses-dugme').ariaPressed = v;
  $('#ses-dugme').textContent = v ? 'Sesi kapat' : 'Sesi aç';
};

$('#ses-dugme').onclick = () => sesAc(!ses.acik);

const LAF = {
  '0@.66': 'Şey… rengi seçip tekneye dokunsana.',
  '1@.24': 'Sana bakıyor. Bir yere tıkla, kırpsın.',
  '2@.72': 'Çubuğu çek, zamanı elinle oynat.',
  '3@.4': 'Sayalım: bin bir, bin…',
  '4@.16': 'O gelen kesme şeker mi?',
  '5@.1': 'Gölgeler de ışık hızında uzuyor.',
  '6@.3': 'Bir foton geliyor. Kıpırdama.',
};

const dendi = new Set();
const gorulen = new Set();

let baslangic = performance.now();
let dokunus = 0;
let sonS = 0;
let sesDurum = {};

function kare(an) {
  requestAnimationFrame(kare);

  const dt = Math.min(0.05, (an - son) / 1000 || 0.016);
  const ham = an - son;
  son = an;

  hedef = scrollY / H;
  const fark = hedef - y;
  y += Math.abs(fark) < 1e-4 || az.matches ? fark : fark * (1 - Math.exp(-dt * 9));
  if (Math.abs(fark) > 0.002) {
    dur = 0;
    dokunus += Math.abs(scrollY - sonS);
  }
  sonS = scrollY;

  t += dt * (dur ? 0 : 1) * (az.matches ? 0.35 : 1);

  simdi = konum(y);
  const { dunya: d, p } = simdi;
  const i = kis(d, 0, N - 1);
  const pd = d < 0 ? 0 : d >= N ? 1 : p;

  if (d !== onceki) {
    degisti(d);
  }
  // Çözünürlük: ekran kartı yetişemezse incelikten biraz kıs
  const olc = olcek[i];
  const yeni = Math.min(devicePixelRatio || 1, 2) * olc;
  if (yeni !== oran) {
    oran = yeni;
    ciz.setPixelRatio(oran);
    ciz.setSize(W, H, false);
  }

  if (ham < 100) {
    ort += (ham - ort) * 0.06;
    if (++say > 45 && ort > 21 && olcek[i] > 0.36) {
      olcek[i] *= 0.82;
      say = 0;
      ort = 16;
    }
  }

  // Metin
  let kx = 0;
  let ky = 0;
  const dar = W < 761 || W < H;

  anlar.forEach((l, j) =>
    l.forEach((a) => {
      let o = 0;
      if (j === d) {
        o = Math.min(ara(p, a.bas - 0.018, a.bas + 0.018), 1 - ara(p, a.son - 0.018, a.son + 0.018));
      }
      if (o !== a.o) {
        a.o = o;
        a.el.style.opacity = o;
        a.el.classList.toggle('acik', o > 0.02);
        a.el.style.transform = `translateY(${((p < (a.bas + a.son) / 2 ? 1 - o : o - 1) * 26).toFixed(1)}px)`;
      }
      if (o > 0.4) {
        kx = a.yan || (d === 2 ? 0.6 : 0);
        ky = 1;
      }
    }),
  );

  const ks = 1 - Math.exp(-dt * 3);
  b.kay.x += ((dar ? 0 : kx * b.en * (d === 2 ? 0.215 : 0.17)) - b.kay.x) * ks;
  b.kay.y += ((dar ? 0.13 * ky : kx === 0 && ky ? 0.07 : 0) - b.kay.y) * ks;

  const fy = 1 - Math.exp(-dt * 5);
  b.fare.x += (fare.x - b.fare.x) * fy;
  b.fare.y += (fare.y - b.fare.y) * fy;

  Object.assign(b, { t, dt: dur ? 0 : dt, pxH: H * oran });
  // Bağımsız oynatım
  if (oyun && oyun.d !== d) {
    oyun = null;
  }
  b.oyna = null;

  if (oyun) {
    if (oyun.sabit !== undefined) {
      b.oyna = oyun.sabit;
    } else {
      oyun.t += b.dt;
      b.oyna = Math.min(1, oyun.t / oyun.sure);
      if (oyun.t > oyun.sure + 0.5) {
        oyun = null;
      }
    }
  }

  if (Math.abs(fark) > 0.02 && oyun?.sabit !== undefined) {
    oyun = null;
  }
  const w = al(i);
  const giris = d < 0 ? p : 1;
  w.guncelle(pd, b, giris);
  if (perde > 0) {
    perde = Math.max(0, perde - dt * 1.6);
  }
  tuval.style.opacity =
    d === 6 && p > 0.95
      ? 1 - ara(p, 0.955, 0.995)
      : perde > 0
        ? 1 - ara(perde, 0, 0.6) * (perde > 0.9 ? ara(1 - perde, 0, 0.1) : 1)
        : 1;
  if (i + 1 < N && pd > 0.55) {
    al(i + 1);
  } // sıradakini önceden kur
  ciz.render(w.sahne, w.kam);

  // Süt sahnesine göz kapağının altından girilir
  const kp = $('#kapak');
  const ko = d < 0 ? 1 - ara(p, 0.12, 0.62) : 0;
  kp.style.opacity = ko;
  kp.style.visibility = ko > 0.01 ? 'visible' : 'hidden';

  const kpn = $('#kapanis');
  const so = d >= N ? ara(p, 0.1, 0.6) : 0;
  kpn.style.opacity = so;
  kpn.classList.toggle('acik', so > 0.02);
  kpn.inert = so < 0.5;

  tuval.style.clipPath = d === 2 && p < 0.07 ? kapakYolu(ara(p, 0, 0.07)) : '';
  // Sayaç
  const sy = $('#sayac');
  sy.classList.toggle('acik', d >= 0 && d < N);

  if (d >= 0 && d < N) {
    const [v, ad] = sureYaz(
      w.saat ? w.saat(b.oyna ?? w.an(p)) : (b.oyna ?? w.an?.(p) ?? p) * DUNYALAR[d].sure,
      DUNYALAR[d].birim ?? DUNYALAR[d].sure,
    );
    if (v !== sy._v) {
      sy._v = v;
      sy.firstChild.textContent = v;
      sy.lastChild.textContent = ad;
    }
    gorulen.add(d);
    sesler(d, b.oyna ?? w.an?.(p) ?? p, p);
  }

  for (const k in LAF) {
    const [kd, kp2] = k.split('@').map(Number);
    if (d === kd && p > kp2 && p < kp2 + 0.12 && !dendi.has(k)) {
      dendi.add(k);
      soyle(LAF[k], d === 1 || d === 4 ? 'saskin' : 'yuz');
    }
  }
  if (d === 1 && bakis && performance.now() - bakis > bakisSon) {
    bakisSon = 1e12;
    al(1).kirp = 1;
    $('#bakis').textContent = 'Bir daha';
    const s = (performance.now() - bakis) / 1000;
    bakis = 0;
    soyle(`O kırptı! ${s.toLocaleString('tr', { maximumFractionDigits: 1 })} saniye. Kazandın.`, 'gulen');
  }

  beden.bak.x = fare.x - 0.9;
  beden.bak.y = -fare.y - 0.8;
  beden.ciz(t, dt, getComputedStyle(kok).getPropertyValue('--m'), d >= N ? -1 : d);
}

let ort = 16;
let say = 0;

const kapakYolu = (k) => {
  const h = (0.5 + 62 * k * k).toFixed(2);
  return `ellipse(${(70 + 40 * k).toFixed(1)}% ${h}% at 50% 50%)`;
};

function sesler(d, s, p) {
  const g = (ad, esik, ne) => {
    const k = s > esik;
    if (sesDurum[ad] !== undefined && k && !sesDurum[ad]) {
      ses.cal(ne);
    }
    sesDurum[ad] = k;
  };
  if (d === 2) {
    g('t', 0.18, 'tac');
  }
  if (d === 3) {
    g('y', 0.77, 'gok');
  }
  if (d === 4) {
    g('c', 0.2, 'cam');
  }
  if (d === 6) {
    g('m', 0.55, 'don');
  }
  if (d === 5) {
    g('i', 0.02, 'isik');
  }
  if (d === 1 && p) {
    g('k', 0.93, 'kirp');
  }
  if (d === 0) {
    for (let i = 1; i < 6; i++) {
      g(`d${i}`, 0.06 + i * 0.055, 'damla');
    }
  }
}

function degisti(d) {
  onceki = d;
  say = 0;
  ort = 16;
  const r = DUNYALAR[d] ?? { murekkep: '#15161c', zemin: '#f3e9d4', vurgu: '#c02a2b' };

  kok.style.setProperty('--m', r.murekkep);
  kok.style.setProperty('--z', r.zemin);
  kok.style.setProperty('--v', r.vurgu);
  kok.style.setProperty('--gk', d === 0 ? '0 0 8px #f3e9d4, 0 0 3px #f3e9d4, 0 0 14px #f3e9d4' : 'none');

  kok.dataset.d = d;
  kok.style.background = d === 2 ? '#050202' : d === 6 ? '#f3e9d4' : r.zemin;
  $('meta[name=theme-color]').content = r.zemin;

  [...gez.children].forEach((e, i) =>
    i === d ? e.setAttribute('aria-current', 'true') : e.removeAttribute('aria-current'),
  );
  gez.style.visibility = d < 0 || d >= N ? 'hidden' : 'visible';
  tuval.classList.toggle('tut', d === 6);

  ses.dunya(d);
  sesDurum = {};
  if (!sohbet.hidden) {
    onerileriBas(zihin.oneriler(d));
  }
  if (d >= N) {
    const sn = Math.round((performance.now() - baslangic) / 1000);
    const dk = Math.floor(sn / 60);
    $('#ozet').textContent =
      `Sen ${dk ? `${dk} dakika ` : ''}${sn % 60} saniye geçirdin. Bu arada gözündeki retinal molekülleri ışık değdikçe düzelip durdu. Bu cümleyi de öyle okudun.`;
    beden.ol('gulen', 8);
  }
}

if (matchMedia('(pointer: coarse)').matches) {
  $('#ipucu').textContent = 'Nereye düşeceğine henüz karar vermedi. Sen seç: bir yere dokun.';
}
boyutla();
scrollTo(0, 0);
requestAnimationFrame(kare);
// Sahneleri boştayken hazırla ki dünyaya girerken takılmasın
const bekle = window.requestIdleCallback ?? ((f) => setTimeout(f, 300));
const isit = new THREE.WebGLRenderTarget(4, 4);

let sira = 1;

const hazirla = () => {
  if (sira >= N) return;
  const w = al(sira++);

  try {
    ciz.compileAsync(w.sahne, w.kam).finally(() => {
      ciz.setRenderTarget(isit);
      ciz.render(w.sahne, w.kam);
      ciz.setRenderTarget(null);
      bekle(hazirla);
    });
  } catch {
    bekle(hazirla);
  }
};

setTimeout(() => bekle(hazirla), 120);
