// Aktarma: kaydırmayı, levhaları, hat haritasını ve sohbeti sahneye bağlar
import '@fontsource-variable/overpass';
import '@fontsource-variable/handjet';
import './stil.css';
import {
  HATLAR,
  BAS,
  KAPAK,
  YOLSONU,
  SON,
  TOPLAM,
  konum,
  surus,
  aracYeri,
  yolcu,
  kis,
  ara,
  YOL,
} from './harita.js';
import { Sahne } from './sahne.js';
import { LEVHA, AV } from './metin.js';
import { saat } from './gun.js';
import { Ses } from './ses.js';
import { Zihin } from './bot/zihin.js';

const $ = (s) => document.querySelector(s);
const az = matchMedia('(prefers-reduced-motion: reduce)');
const tuval = $('#gl');

history.scrollRestoration = 'manual';

const ses = new Ses();
let S = null;
let W = innerWidth;
let H = innerHeight;
let y = 0;
let t = 0;
let son = 0;
let oran = Math.min(devicePixelRatio || 1, 1.5);
let hat = -1;

// Levhalar
const L = LEVHA.map(([i, a, b, bas, yazi, dugme]) => {
  const e = document.createElement('section');
  const h = HATLAR[i];
  e.className = 'levha';
  e.style.setProperty('--r', h?.renk ?? '#1c1a14');
  e.style.setProperty('--y', h?.yazi ?? '#f5b800');

  e.innerHTML = `<header><b>${h?.kod ?? 'Beşiktaş'}</b><span>${h ? `${h.durak[0][0]} – ${h.tepe ? 'Piyer Loti' : h.durak.at(-1)[0]}` : 'Son durak'}</span></header><h2>${bas}</h2><p>${yazi}</p>${dugme ? `<button type="button" data-e="${dugme[0]}">${dugme[1]}</button>` : ''}`;
  $('#levhalar').append(e);
  const [q, n] = i > 9 ? [YOLSONU, SON] : [BAS[i], h.boy];
  return { e, a: q + a * n, b: q + b * n, acik: false };
});

// Hat haritası
const serit = $('#serit');

HATLAR.forEach((h, i) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.style.cssText = `--r:${h.renk};--y:${h.yazi};flex-grow:${h.boy}`;
  b.innerHTML = `<span>${h.kod}</span>`;
  b.ariaLabel = `${h.ad}: ${h.durak[0][0]}`;
  b.onclick = () => uc(BAS[i] + 0.12 * h.boy);
  serit.append(b);
});

const imlec = document.createElement('i');
serit.append(imlec);

function boyutla() {
  const e = H;
  W = innerWidth;
  H = innerHeight;
  $('#yol').style.height = `${(TOPLAM + 1) * H}px`;
  if (e !== H) {
    scrollTo({ top: (scrollY / e) * H, behavior: 'instant' });
  }
  S?.boyut(W, H, oran);
}

addEventListener('resize', boyutla);
boyutla();

// Uçuş: uzağa giderken de kesme yok, yol hızlı sarılır
let ucus = null;
const surdur = $('#surdur');
let suruyor = false;

function sur(v) {
  suruyor = v;
  surdur.ariaPressed = v;
  surdur.ariaLabel = v ? 'Durdur' : 'Kendi gitsin';
}

surdur.onclick = () => {
  ucus = null;
  if (!suruyor && y > TOPLAM - 0.4) return basaDon();
  sur(!suruyor);
};

function uc(u, sonra, surSonra = suruyor) {
  u = kis(u, 0, TOPLAM);
  const d = Math.abs(u - y);
  sur(false);

  if (az.matches) {
    $('#perde').classList.add('acik');
    setTimeout(() => {
      scrollTo({ top: u * H, behavior: 'instant' });
      y = u;
      $('#perde').classList.remove('acik');
      sonra?.();
    }, 260);
    return;
  }

  ucus = { a: y, b: u, t: 0, s: Math.min(5.5, 0.9 + 0.36 * d ** 0.68), sonra, surSonra };
}

const basaDon = () => uc(0);

for (const o of ['wheel', 'touchstart']) {
  addEventListener(
    o,
    (e) => {
      if (e.target.closest?.('#sohbet,#hat')) return;
      ucus = null;
      if (suruyor) {
        sur(false);
      }
    },
    { passive: true },
  );
}

addEventListener('keydown', (e) => {
  if (e.target.closest?.('input')) return;
  if (
    ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End'].includes(e.key) ||
    (e.key === ' ' && !e.target.closest?.('button'))
  ) {
    ucus = null;
    sur(false);
  }
  if (e.key === 'Escape' && !sohbet.hidden) {
    kapat();
    $('#akbil').focus();
  }
});

$('#kart').onclick = () => {
  sesAc(true);
  ses.cal('dit');
  $('#kart').classList.add('okundu');
  setTimeout(() => $('#kart').classList.remove('okundu'), 1600);
  led('İyi yolculuklar', 2.4);
  setTimeout(() => uc(BAS[0] + 0.06 * HATLAR[0].boy, null, true), 500);
};

function sesAc(v) {
  ses.ac(v);
  $('#ses').ariaPressed = v;
}

$('#ses').onclick = () => sesAc(!ses.acik);

// LED tabela
let ledT = 0;
let ledM = '';

const led = (m, s = 2.5) => {
  ledM = m;
  ledT = s;
};

const yazLed = (e, m) => {
  if (e.textContent !== m) {
    e.textContent = m;
  }
};

function ledYaz(u, i, dt) {
  ledT -= dt;
  const h = HATLAR[i];
  $('#led').style.setProperty('--r', h?.renk ?? '#f5b800');
  $('#led').style.setProperty('--y', h?.yazi ?? '#1c1a14');
  yazLed($('#led-hat'), h ? h.kod : 'BEŞİKTAŞ');
  yazLed($('#led-saat'), saat(u));
  if (ledT > 0) return yazLed($('#led-yazi'), ledM);
  if (i < 0) return yazLed($('#led-yazi'), 'Kartınızı okutunuz');
  if (!h) return yazLed($('#led-yazi'), 'Son durak. Belki de ilk.');

  const s = surus(i, u);
  const d = h.durak.find(([, f]) => f > s + 0.004);

  yazLed(
    $('#led-yazi'),
    s <= 0.001
      ? `${h.durak[0][0]}: biniş`
      : d
        ? `Sonraki durak: ${d[0]}`
        : i < 9
          ? `Aktarma: ${HATLAR[i + 1].ad}`
          : 'İnecek var',
  );
}

// Etkileşimler
let kalabalik = 160;
let sepyaT = 0;

const EY = {
  dur() {
    ses.cal('dur');
    led('DURACAK', 2.2);
    S.arac.zipla(0);
    soyle('Kaptan duydu. Durmuyor ama duydu.');
  },

  sikis() {
    S.arac.zipla(1);
    S.arac.yig.count = Math.min(60, S.arac.yig.count + 6);
    kalabalik += 6;
    ses.cal('kapi');
    led(`Yolcu: ${kalabalik}`, 2.4);
    soyle(
      S.arac.yig.count >= 60
        ? 'Tavan doldu. Bunu söyleyeceğim aklıma gelmezdi.'
        : ['Arkalara doğru ilerleyelim!', 'Biraz daha, biraz daha…', 'Kuyruğuma basan var.'][
            Math.floor(Math.random() * 3)
          ],
    );
  },

  balik() {
    S.trafik.toplan = 1;
    ses.cal('su');
    soyle('Hepsine bakıyorum. Sakince.');
  },

  yanki() {
    S.akbil.miyav();
    ses.cal('yanki');
    soyle('Miyav… yav… av… v…');
  },

  miyav() {
    S.akbil.miyav();
    ses.cal('miyav');
  },

  can() {
    ses.cal('can');
    S.arac.zipla(4);
    S.trafik.urk = 1;
    soyle('Yol verin, tarih geçiyor.');
  },

  sepya() {
    S.sepya = S.sepya ? 0 : 1;
    sepyaT = S.sepya;
    ses.cal('eski');
    led(S.sepya ? 'YIL: 1875' : 'YIL: BUGÜN', 2.6);
    soyle(S.sepya ? 'O zaman da kediydim.' : 'Döndük. Fiyatlar aynı değil.');
  },

  olta() {
    ses.cal('su');
    led('Olta suda…', 1.6);
    setTimeout(() => {
      const i = Math.floor(Math.random() * AV.length);
      ses.cal('zipla');
      soyle(AV[i]);
    }, 1300);
  },

  boya() {
    const p = yolcu(y);
    S.boyaBasla(p.x, p.z);
    ses.cal('boya');
    soyle('Komşular alışır.');
  },

  salla() {
    S.arac.sallaH += 1.5;
    ses.cal('zipla');
    soyle('Bunu bir daha yapma. Tamam, bir daha yap.');
  },

  simit() {
    const p = yolcu(y);
    const k = S.k.position;
    const d = Math.hypot(k.x - p.x, k.z - p.z);
    S.trafik.simit = { x: p.x + ((k.x - p.x) / d) * 11, y: 9, z: p.z + ((k.z - p.z) / d) * 11, t: 0 };
    ses.cal('marti');
    soyle('Yarısı benim diye anlaşmıştık.');
  },

  duduk() {
    ses.cal('duduk');
    S.sars = 1.2;
    soyle('Kız Kulesi’ne selam.');
  },

  bastan: basaDon,
};

$('#levhalar').addEventListener('click', (e) => {
  const b = e.target.closest('[data-e]');
  if (b) {
    EY[b.dataset.e]?.();
  }
});

// Kediye dokun, sürükleyip çevrene bakın
let bas = null;
tuval.addEventListener('pointerdown', (e) => {
  bas = { x: e.clientX, y: e.clientY, s: 0, ax: S?.bak.x ?? 0, ay: S?.bak.y ?? 0 };
});

addEventListener('pointermove', (e) => {
  if (!bas || !S) return;
  const dx = e.clientX - bas.x;
  const dy = e.clientY - bas.y;
  if (e.pointerType === 'mouse' || Math.abs(dx) > Math.abs(dy) * 1.4) {
    bas.s = Math.max(bas.s, Math.hypot(dx, dy));
    if (bas.s > 6) {
      S.bakHedef = { x: kis(bas.ax - dx * 0.14, -55, 55), y: kis(bas.ay + dy * 0.09, -6, 26) };
    }
  }
});

addEventListener('pointerup', (e) => {
  if (!bas) return;
  const k = bas;
  bas = null;
  if (S) {
    S.bakHedef = { x: 0, y: 0 };
  }
  if (k.s > 6 || !S) return;
  const p = yolcu(y);
  const [x, q] = S.ekranda(p.x, p.y + 2, p.z);
  if (Math.hypot(e.clientX - x, e.clientY - q) < Math.max(50, H * 0.09)) {
    EY.miyav();
    soyle(
      ['Mırrr.', 'Kulak arkası lütfen.', 'Yolculuk sırasında kediyle konuşmak serbesttir.', 'Dıt.'][
        Math.floor(Math.random() * 4)
      ],
    );
  }
});

addEventListener('pointercancel', () => {
  bas = null;
  if (S) {
    S.bakHedef = { x: 0, y: 0 };
  }
});

// Akbil
let hafiza = {};

try {
  hafiza = JSON.parse(localStorage.getItem('akbil') || '{}');
} catch {
  /* boş */
}

const zihin = new Zihin({ hafiza });
const balon = $('#balon');
const sohbet = $('#sohbet');
const akis = $('#akis');
let balonT = 0;

function soyle(m) {
  S?.akbil.miyav();
  if (!sohbet.hidden) return yaz(m);
  balon.textContent = m;
  balon.classList.add('acik');
  balonT = 2.2 + m.length * 0.045;
}

const yaz = (m, k = '') => {
  const p = document.createElement('p');
  p.textContent = m;
  p.className = k;
  akis.append(p);
  akis.scrollTop = 1e6;
};

const oner = (l) =>
  $('#oneriler').replaceChildren(
    ...l.map((m) => {
      const e = document.createElement('button');
      e.type = 'button';
      e.textContent = m;
      e.onclick = () => sor(m);
      return e;
    }),
  );

function sor(m) {
  if (!m.trim()) return;
  yaz(m, 'ben');
  const c = zihin.yanitla(m, { hat });

  setTimeout(
    () => {
      yaz(c.metin);
      oner(c.oneriler);
      S?.akbil.miyav();
      if (c.eylem) {
        eylem(c.eylem);
      }
    },
    az.matches ? 40 : 380,
  );
}

function eylem(e) {
  if (e.tur === 'git') {
    if (W < 761) {
      kapat();
    }
    const h = HATLAR[e.hat];
    uc(e.hat < 0 ? 0 : e.hat > 9 ? TOPLAM : durakU(e.hat, e.f ?? 0.12), e.sonra && (() => EY[e.sonra]()));
  } else if (e.tur === 'ses') {
    sesAc(e.acik);
  } else if (e.tur === 'sur') {
    ucus = null;
    sur(e.acik);
  } else if (e.tur === 'hatirla') {
    try {
      localStorage.setItem('akbil', JSON.stringify(zihin.hafiza));
    } catch {
      /* boş */
    }
  } else {
    EY[e.tur]?.();
  }
}

function durakU(i, f) {
  let a = BAS[i];
  let b = BAS[i + 1];
  for (let n = 0; n < 24; n++) {
    const m = (a + b) / 2;
    if (surus(i, m) < kis(f, 0.02, 0.985)) {
      a = m;
    } else {
      b = m;
    }
  }
  return a;
}

const kapat = () => {
  sohbet.hidden = true;
  $('#akbil').ariaExpanded = 'false';
};

$('#akbil').onclick = () => {
  if (!sohbet.hidden) return kapat();
  sohbet.hidden = false;
  $('#akbil').ariaExpanded = 'true';
  balon.classList.remove('acik');
  if (!akis.children.length) {
    yaz(
      hafiza.ad
        ? `Yine sen, ${hafiza.ad}. Yanım boş.`
        : 'Miyav. Ben Akbil. Yol sor, hat sor, kulak arkası teklif et.',
    );
  }
  oner(zihin.oneriler(hat));
  if (matchMedia('(pointer: fine)').matches) {
    $('#soru').focus();
  }
};

$('#sohbet-kapat').onclick = () => {
  kapat();
  $('#akbil').focus();
};

$('#sor').onsubmit = (e) => {
  e.preventDefault();
  const q = $('#soru');
  sor(q.value);
  q.value = '';
};

// Döngü
let yavas = 0;
let kare = 0;
let eskiArac = -1;
let hizY = 0;
const kay = [0, 0];

function dongu(simdi) {
  requestAnimationFrame(dongu);
  const dt = Math.min(0.05, (simdi - son) / 1000 || 0.016);
  const ham = simdi - son;
  son = simdi;
  t += dt;

  if (ucus) {
    ucus.t += dt;
    const q = Math.min(1, ucus.t / ucus.s);
    const e = q < 0.5 ? 4 * q ** 3 : 1 - (-2 * q + 2) ** 3 / 2;
    const u = ucus.a + (ucus.b - ucus.a) * e;
    scrollTo({ top: u * H, behavior: 'instant' });
    y = u;
    if (q >= 1) {
      const f = ucus;
      ucus = null;
      f.sonra?.();
      if (f.surSonra) {
        sur(true);
      }
    }
  } else if (suruyor) {
    y = Math.min(TOPLAM, y + dt * 0.3);
    scrollTo({ top: y * H, behavior: 'instant' });
    if (y >= TOPLAM) {
      sur(false);
    }
  } else {
    const h = kis(scrollY / H, 0, TOPLAM);
    y += (h - y) * (1 - Math.exp(-dt * 9));
    if (Math.abs(h - y) < 0.0004) {
      y = h;
    }
  }

  const k = konum(y);

  if (k.i !== hat) {
    const g = hat;
    hat = k.i;
    if (hat > g && hat < 10 && hat > 0) {
      ses.cal('kapi');
    }
    if (S.sepya && hat !== 5) {
      S.sepya = 0;
    }
    if (!sohbet.hidden) {
      oner(zihin.oneriler(hat));
    }
    [...serit.querySelectorAll('button')].forEach((b, i) => b.toggleAttribute('aria-current', i === hat));
  }

  // Metnin karşı tarafını boş bırak
  const dik = S.dik;
  const kapakta = 1 - ara(y, KAPAK * 0.5, KAPAK + 0.3);
  const hx = dik ? 0 : !sohbet.hidden ? -0.02 : W < 1000 ? -0.3 : -0.2 - kapakta * 0.1;
  const hy = dik ? -0.3 : 0;
  const f = 1 - Math.exp(-dt * 6);
  kay[0] += (hx - kay[0]) * (kare < 3 ? 1 : f);
  kay[1] += (hy - kay[1]) * (kare < 3 ? 1 : f);
  S.kay = kay;
  const bh = S.bakHedef ?? { x: 0, y: 0 };
  const bf = 1 - Math.exp(-dt * (bas ? 14 : 4));
  S.bak.x += (bh.x - S.bak.x) * bf;
  S.bak.y += (bh.y - S.bak.y) * bf;

  const r = S.ciz(y, t, dt);

  // Arayüz
  $('#kapak').classList.toggle('acik', y < KAPAK * 0.62);
  for (const l of L) {
    const a = y >= l.a && y < l.b;
    if (a !== l.acik) {
      l.acik = a;
      l.e.classList.toggle('acik', a);
      l.e.inert = !a;
    }
  }
  ledYaz(y, k.i, dt);
  imlec.style.left = `${kis((y - KAPAK) / (YOLSONU - KAPAK)) * 100}%`;

  if (balonT > 0) {
    balonT -= dt;
    const p = r.y;
    const [x, q] = S.ekranda(p.x, p.y + 4.4, p.z);
    balon.style.transform = `translate(${kis(x, 130, W - 130)}px,${kis(q, 110, H - 60)}px) translate(-50%,-100%)`;
    if (balonT <= 0) {
      balon.classList.remove('acik');
    }
  }

  const s = k.i >= 0 && k.i < 10 ? aracYeri(k.i, y) : 0;
  hizY += (kis(Math.abs(s - (dongu.s ?? s)) / Math.max(dt, 0.004) / 40) - hizY) * (1 - Math.exp(-dt * 3));
  dongu.s = s;
  ses.sur(HATLAR[k.i]?.id, hizY, dt);
  if (r.y.hava && eskiArac >= 0) {
    ses.cal('zipla');
  }
  eskiArac = r.y.hava ? -1 : 0;

  // Yavaş cihazda çözünürlüğü düşür
  if (++kare > 60 && !document.hidden && ham < 200) {
    yavas = yavas * 0.97 + ham * 0.03;
    if (yavas > 22 && oran > 0.6) {
      oran = Math.max(0.6, oran * 0.84);
      S.boyut(W, H, oran);
      yavas = 16;
    }
  }
}

async function basla() {
  await Promise.all([
    document.fonts.load('800 40px "Overpass Variable"', 'BEŞİKTAŞ ığ'),
    document.fonts.load('500 20px "Handjet Variable"', 'ŞİĞ'),
  ]).catch(() => {});
  await new Promise((r) => setTimeout(r, 30));
  S = new Sahne(tuval);
  S.boyut(W, H, oran); // Bütün dünyaları bir kez küçük çiz ki ilk geçişte takılmasın

  const [w, h] = [S.w, S.h];
  S.boyut(320, 200, 1);
  for (const u of [
    0,
    ...HATLAR.flatMap((q, i) => [BAS[i] + 0.12 * q.boy, BAS[i] + 0.55 * q.boy]),
    YOLSONU + 2,
    TOPLAM,
  ]) {
    S.ciz(u, 1, 0.016);
  }
  S.boyut(w, h, oran);

  y = kis(scrollY / H, 0, TOPLAM);
  son = performance.now();
  document.documentElement.classList.add('hazir');
  requestAnimationFrame(dongu);
  if (import.meta.env.DEV) {
    window.D = { S, uc, sor, EY, y: () => y, TOPLAM, BAS, HATLAR, KAPAK, YOLSONU, SON };
  }
}

basla();
