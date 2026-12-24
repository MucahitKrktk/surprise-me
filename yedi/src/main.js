// Yedi Kapı: yolculuğu, yazıları, ölçü çizgilerini ve gidişi yönetir
import '@fontsource/marcellus/latin.css';
import '@fontsource/marcellus/latin-ext.css';
import '@fontsource-variable/mona-sans';
import '@fontsource/amiri/arabic-700.css';
import './stil.css';

import { KAPI, YAZI, OLCU, BOY, OYUN } from './metin.js';
import { Gezi, SIRA, UZ, BAS, TOPLAM, nerede } from './gezi.js';
import { Ses } from './ses.js';
import { Zihin } from './bot/zihin.js';

const $ = (s) => document.querySelector(s);
const html = document.documentElement;
const azalt = matchMedia('(prefers-reduced-motion: reduce)').matches;
const telefon = matchMedia('(pointer: coarse)').matches;

const kis = (x, a, b) => Math.min(b, Math.max(a, x));

let W = innerWidth;
let H = innerHeight;
let s = 0;
let hedef = 0;
let oto = false;
let bitti = -1;
let perde = 0;
let perdeH = 0;
let gidilen = null;
let basladi = false;

let oran = kis(devicePixelRatio, 1, telefon ? 1.5 : 1.6);
const g = new Gezi($('#gl'));
const ses = new Ses();

const boyutla = () => {
  const e = H;
  W = innerWidth;
  H = innerHeight;
  $('#yol').style.height = `${(TOPLAM + 1) * H}px`;
  if (e !== H) {
    scrollTo({ top: (scrollY / e) * H, behavior: 'instant' });
  }
  g.boy(W, H, oran);
  $('#olcu').setAttribute('viewBox', `0 0 ${W} ${H}`);
};

// --- yazılar
const yz = [];

for (const ad of SIRA) {
  for (const y of YAZI[ad]) {
    const e = document.createElement('section');
    e.className = 'yazi';
    const i = SIRA.indexOf(ad);
    e.style.top = `${(BAS[i] + y.u[0]) * 100}lvh`;
    e.innerHTML = `${y.bas ? `<h2>${y.bas}</h2>` : ''}${y.yer ? `<small>${y.yer}</small>` : ''}<p>${y.y}</p>${y.son ? '<button type="button" class="bastan">Baştan yürü</button>' : ''}`;
    $('#yazilar').append(e);
    yz.push({ e, a: BAS[i] + y.u[0], b: BAS[i] + y.u[1] });
  }
}

// --- ölçü çizgileri
const NS = 'http://www.w3.org/2000/svg';
const ol = [];

for (const ad of Object.keys(OLCU)) {
  for (const o of OLCU[ad]) {
    const q = document.createElementNS(NS, 'g');
    q.innerHTML = `<path/><text>${o.y}</text>`;
    q.style.display = 'none';
    $('#olcu').append(q);
    ol.push({ q, p: q.firstChild, t: q.lastChild, i: SIRA.indexOf(ad), ...o, k: 0 });
  }
}

const ad7 = BOY.map(([a, b, ...p]) => {
  const e = document.createElement('div');
  e.innerHTML = `${a}${b ? `<b>${b}</b>` : ''}`;
  $('#adlar').append(e);
  return { e, p };
});

// --- kapı çizgisi: siluetler aynı ölçekte
const sil = (k, O = 6) => {
  const w = k.w * O;
  const h = k.h * O;
  if (!w) return '';
  const d = {
    duz: `M0 0V${-h}H${w}V0z`,
    kemer: `M0 0V${-(h - w / 2)}A${w / 2} ${w / 2} 0 0 1 ${w} ${-(h - w / 2)}V0z`,
    yamuk: `M0 0L${w * 0.1} ${-h}H${w * 0.9}L${w} 0z`,
    sivri: `M0 0V${-h * 0.66}Q0 ${-h * 0.9} ${w / 2} ${-h}Q${w} ${-h * 0.9} ${w} ${-h * 0.66}V0z`,
  }[k.bicim];
  return `<svg width="${w + 2}" height="${h + 2}" viewBox="-1 ${-h - 1} ${w + 2} ${h + 2}" aria-hidden="true"><path d="${d}"/></svg>`;
};

const kd = KAPI.map((k, i) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'kp';
  b.innerHTML = `${i < 7 ? sil(k) : '<svg width="30" height="16" viewBox="0 0 30 16" aria-hidden="true"><path d="M1 15V6h4v9M8 15V2h5v13M16 15V8h4v7M23 15V5h5v10"/></svg>'}<span>${k.isim}</span>`;
  b.setAttribute(
    'aria-label',
    i < 7 ? `${k.isim}: ${k.kapi}, ${String(k.h).replace('.', ',')} metre` : 'Yedisi yan yana',
  );
  b.onclick = () => {
    ses.tik();
    git(varis(i));
  };
  $('#kapilar').append(b);
  return b;
});

// --- gidiş
function varis(i) {
  return BAS[i] + (i === 7 ? 0.5 : Math.max(1.8, OYUN[SIRA[i]].u[0] + 0.15));
}

export function git(y) {
  basla();
  gidilen = y;
  perdeH = 1;
}

function basla() {
  if (basladi) return;
  basladi = true;
  html.classList.add('yolda');
}

function otoAyar(v) {
  oto = v;
  $('#yuru').setAttribute('aria-pressed', v);
  $('#yuru').setAttribute('aria-label', v ? 'Dur' : 'Kendi yürüsün');
}

$('#basla').onclick = () => {
  ses.ac();
  $('#ses').setAttribute('aria-pressed', 'true');
  basla();
  otoAyar(true);
};

$('#yuru').onclick = () => {
  basla();
  otoAyar(!oto);
};

$('#ses').onclick = () => $('#ses').setAttribute('aria-pressed', ses.cevir());

$('#simdi').onclick = () => {
  g.simdi = !g.simdi;
  $('#simdi').setAttribute('aria-pressed', g.simdi);
};

$('#yazilar').addEventListener('click', (e) => {
  if (e.target.closest('.bastan')) {
    git(0);
  }
});

for (const t of ['wheel', 'touchstart', 'pointerdown']) {
  addEventListener(
    t,
    (e) => {
      if (e.target?.closest?.('button,aside,nav,input')) return;
      if (oto) {
        otoAyar(false);
      }
    },
    { passive: true },
  );
}

addEventListener(
  'scroll',
  () => {
    const y = scrollY / H;
    if (y > 0.05) {
      basla();
    }
    hedef = y;
  },
  { passive: true },
);

addEventListener('resize', boyutla);

addEventListener('keydown', (e) => {
  if (e.target.matches?.('input')) return;
  if (e.key === ' ' && !e.target.closest?.('button')) {
    e.preventDefault();
    $('#yuru').click();
  }
  if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End'].includes(e.key) && oto) {
    otoAyar(false);
  }
  const n = +e.key;
  if (n >= 1 && n <= 8) {
    kd[n - 1].click();
  }
});

if (!telefon) {
  addEventListener('pointermove', (e) => {
    g.fare = azalt ? [0, 0] : [(e.clientX / W - 0.5) * 2, (e.clientY / H - 0.5) * 2];
  });
}

// --- oyunlar
let oyunAd = '';
const o1 = $('#oyun');
const o2 = $('#oyun2');

export function oyna(ad, v) {
  const o = g.olay[ad];
  if (!o) return false;
  const son = o.cevir(v);
  ses.olay(ad, son);
  oyunAd = '';
  return son;
}

o1.onclick = () => oyna(SIRA[g.i]);
o2.onclick = () => ses.alkis();

function oyunYaz(ad, u) {
  const t = OYUN[ad];
  const ac =
    t && u > t.u[0] && u < t.u[1] && g.olay[ad] && !(g.simdi && ['petra', 'chichen', 'taj'].includes(ad));
  const im = ac ? `${ad}${g.olay[ad].acik}` : '-';
  if (im === oyunAd) return;
  oyunAd = im;
  o1.hidden = !ac;
  o2.hidden = !(ac && t.iki);
  if (ac) {
    o1.textContent = g.olay[ad].acik ? t.kapa : t.ac;
    o1.setAttribute('aria-pressed', g.olay[ad].acik);
    if (t.iki) {
      o2.textContent = t.iki;
    }
  }
}

// --- bekçi
const zihin = new Zihin();
const akis = $('#akis');
const sohbet = $('#sohbet');

const satir = (m, k) => {
  const e = document.createElement('p');
  e.className = k;
  e.textContent = m;
  akis.append(e);
  akis.scrollTop = 1e6;
};

const oner = (l) => {
  $('#oneriler').replaceChildren(
    ...l.map((x) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = x;
      b.onclick = () => sor(x);
      return b;
    }),
  );
};

function sor(m) {
  if (!m.trim()) return;
  satir(m, 'ben');
  const y = zihin.yanitla(m, { ad: SIRA[g.i ?? 0], simdi: g.simdi });

  setTimeout(
    () => {
      satir(y.metin, 'o');
      oner(y.oneriler);
      const e = y.eylem;
      if (!e) return;
      if (e.git !== undefined) {
        git(e.git === 'son' ? BAS[7] + 3.2 : varis(SIRA.indexOf(e.git)));
      }
      if (e.oyna) {
        const i = SIRA.indexOf(e.oyna);
        const [i0, u0] = nerede(s);
        const [a, b] = OYUN[e.oyna].u;
        if (i !== i0 || u0 < a || u0 > b) {
          git(BAS[i] + (e.u ?? (a + b) / 2));
        }
        oyna(e.oyna, true);
      }
      if (e.simdi !== undefined && e.simdi !== g.simdi) {
        $('#simdi').click();
      }
      if (e.alkis) {
        ses.alkis();
      }
      if (e.yuru !== undefined) {
        basla();
        otoAyar(e.yuru);
      }
    },
    azalt ? 0 : 260,
  );
}

const sac = (v) => {
  sohbet.hidden = !v;
  $('#bekci').setAttribute('aria-expanded', v);

  if (v) {
    if (!akis.children.length) {
      satir('Yedi kapının anahtarı bende. Sor ya da nereye gideceğini söyle.', 'o');
      oner(zihin.oneriler(SIRA[g.i ?? 0]));
    }
    if (!telefon) {
      $('#soru').focus();
    }
  } else {
    $('#bekci').focus();
  }
};

$('#bekci').onclick = () => sac(sohbet.hidden);
$('#sohbet-kapat').onclick = () => sac(false);
sohbet.addEventListener('keydown', (e) => e.key === 'Escape' && sac(false));

$('#sor').onsubmit = (e) => {
  e.preventDefault();
  const v = $('#soru').value;
  $('#soru').value = '';
  sor(v);
};

// --- yükleme: ilk iki kapı önce, gerisi arkadan. Atlanan yer öne alınır
let istek = null;
const hazirMi = (i) => i < SIRA.length && !!g.d[SIRA[i]]?.hazir;

async function yukle() {
  for (;;) {
    let i = -1;
    if (istek !== null) {
      if (istek === 7) {
        i = [0, 1, 2, 3, 4, 5, 6, 7].find((k) => !hazirMi(k)) ?? -1;
      } else {
        i = !hazirMi(istek) ? istek : !hazirMi(istek + 1) && istek < 6 ? istek + 1 : -1;
      }
    }
    if (i < 0) {
      const [k] = nerede(s);
      i =
        [k, k + 1, 0, 1, 2, 3, 4, 5, 6, 7].find(
          (q) => q < 8 && !hazirMi(q) && !(q === 7 && [0, 1, 2, 3, 4, 5, 6].some((w) => !hazirMi(w))),
        ) ?? -1;
    }
    if (i < 0) return;

    for (let d = 0; ; d++) {
      try {
        await g.yukle(i);
        break;
      } catch (e) {
        if (d > 2) {
          throw e;
        }
        await new Promise((r) => setTimeout(r, 800 * (d + 1)));
      }
    }

    if (i === 0 && !html.classList.contains('hazir')) {
      html.classList.add('hazir');
      $('#basla').disabled = false;
      $('#basla span').textContent = 'Kapıya yürü';
    }
    await new Promise((r) => setTimeout(r, 60));
  }
}

// --- kare
let son = performance.now();
let yavas = 0;
let say = 0;
let sonAd = '';
let oncekiS = 0;

function kare(n) {
  requestAnimationFrame(kare);
  const ham = n - son;
  son = n;
  const dt = Math.min(0.05, ham / 1000);
  if (document.hidden || !hazirMi(0)) return;

  if (oto && gidilen === null) {
    const y = scrollY + H * 0.215 * dt;
    if (y >= TOPLAM * H - 1) {
      otoAyar(false);
    }
    hassas += H * 0.215 * dt;
    const t = Math.floor(hassas);
    if (t) {
      hassas -= t;
      scrollTo(0, scrollY + t);
    }
    hedef = (scrollY + hassas) / H;
    void y;
  }

  perde += kis(perdeH - perde, -dt * 2.2, dt * 3.4);

  if (gidilen !== null && perde >= 1) {
    const [i] = nerede(gidilen);
    istek = i;
    if (hazirMi(i) && (i >= 6 || hazirMi(i + 1) || say++ > 240)) {
      hedef = s = gidilen;
      scrollTo({ top: gidilen * H, behavior: 'instant' });
      g.m.ilk = true;
      gidilen = null;
      istek = null;
      perdeH = 0;
      say = 0;
    }
  }

  $('#perde').style.opacity = perde;

  let tavan = TOPLAM;
  for (let i = 0; i < 8; i++) {
    if (!hazirMi(i)) {
      tavan = BAS[i] - 3.7;
      break;
    }
  }
  const h = Math.min(hedef, tavan);
  const bk = (hedef > tavan + 0.05 && gidilen === null) || (gidilen !== null && perde >= 1);
  if (bk === $('#bekle').hidden) {
    $('#bekle').hidden = !bk;
  }
  s += (h - s) * (1 - Math.exp(-dt * (azalt ? 30 : 6.5)));
  if (Math.abs(h - s) < 1e-5) {
    s = h;
  }
  if (s > tavan) {
    s = tavan;
  }
  const [i, u] = nerede(s);
  g.kare(s, dt);
  const ad = SIRA[g.i];

  // sahne ağırsa çözünürlüğü kademeli düşür
  if (perde < 0.01 && ham < 400) {
    yavas = yavas * 0.97 + Math.min(ham, 60) * 0.03;
    if (yavas > 27 && oran > 0.75 && n > bitti + 2500) {
      oran = Math.max(0.75, oran * 0.86);
      bitti = n;
      yavas = 17;
      g.boy(W, H, oran);
    }
  }
  for (const y of yz) {
    const a = s > y.a && s < y.b;
    if (a !== y.k) {
      y.k = a;
      y.e.classList.toggle('acik', a);
      y.e.inert = !a;
    }
  }
  html.classList.toggle('kapakta', s < 0.75 && !oto);

  if (ad !== sonAd) {
    sonAd = ad;
    $('#k-ad').textContent = KAPI[g.i].isim;
    kd.forEach((b, k) => {
      b.classList.toggle('burada', k === g.i);
      if (k === g.i) {
        b.setAttribute('aria-current', 'step');
      } else {
        b.removeAttribute('aria-current');
      }
    });
    html.dataset.yer = ad;
  }

  const sa = g.saat ?? 0;
  const dk = Math.floor((sa % 1) * 60);
  const ys =
    ad === 'hepsi'
      ? ''
      : `Yerel saat ${String(Math.floor(sa)).padStart(2, '0')}.${String(dk).padStart(2, '0')}`;
  if ($('#k-saat').textContent !== ys) {
    $('#k-saat').textContent = ys;
  }
  oyunYaz(ad, g.u);

  for (const o of ol) {
    const v = o.i === g.i && g.i === i && u > o.u[0] && u < o.u[1];
    o.k += kis((v ? 1 : 0) - o.k, -dt * 3, dt * 1.3);
    const a = o.k > 0.002 && g.i === o.i && g.izdus(o.a);
    const b = a && g.izdus(o.b);
    if (!a || !b) {
      if (o.gor) {
        o.gor = false;
        o.q.style.display = 'none';
      }
      continue;
    }
    if (!o.gor) {
      o.gor = true;
      o.q.style.display = '';
    }
    const t = o.k * o.k * (3 - 2 * o.k);
    const x = a[0] + (b[0] - a[0]) * t;
    const y = a[1] + (b[1] - a[1]) * t;
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = (-(b[1] - a[1]) / L) * 7;
    const ny = ((b[0] - a[0]) / L) * 7;
    o.p.setAttribute(
      'd',
      `M${a[0]} ${a[1]}L${x} ${y}M${a[0] - nx} ${a[1] - ny}L${a[0] + nx} ${a[1] + ny}M${x - nx} ${y - ny}L${x + nx} ${y + ny}`,
    );
    const dik = Math.abs(b[1] - a[1]) > Math.abs(b[0] - a[0]);
    const px = kis((a[0] + x) / 2 + (dik ? 12 : 0), 14, W - 80);
    const py = kis((a[1] + y) / 2 + (dik ? 0 : -12), 30, H - 90);
    o.t.setAttribute('x', px);
    o.t.setAttribute('y', py);
    o.t.setAttribute('text-anchor', dik ? 'start' : 'middle');
    o.t.style.opacity = t;
  }

  const hs = ad === 'hepsi' && g.u > 2.5;
  html.classList.toggle('dizi', hs);
  if (hs) {
    for (const [n, q] of ad7.entries()) {
      const p = g.izdus(q.p);
      q.e.style.transform = p
        ? `translate(${W < 760 ? kis(p[0], 42, W - 46) : p[0]}px,${p[1]}px) translate(-50%,-100%) translateY(${W < 760 && n % 2 ? -34 : 0}px)`
        : 'translate(-999px,0)';
    }
  }

  ses.kare(
    {
      ad,
      u: g.u,
      L: UZ[g.i],
      hiz: Math.abs(s - oncekiS) / dt,
      s,
      gece: g.d[ad]?.u.uGece.value ?? 0,
      olay: g.olay[ad],
    },
    dt,
  );

  oncekiS = s;
}

let hassas = 0;

history.scrollRestoration = 'manual';
boyutla();
scrollTo(0, 0);

yukle().catch(() => {
  $('#basla span').textContent = 'Taşlar yüklenemedi';
  $('#bekle').hidden = false;
  $('#bekle').textContent = 'Bağlantı koptu. Sayfayı yenileyince kaldığı yerden yürürsün.';
});

requestAnimationFrame(kare);

if (import.meta.env.DEV) {
  window.yedi = {
    g,
    ses,
    git,
    oyna,
    sor,
    get s() {
      return s;
    },
    set s(v) {
      hedef = s = v;
      scrollTo(0, v * H);
    },
  };
}
