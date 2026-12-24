// Su: musluğu, tıpayı, balığı, suyu ve duvardaki yazıyı yönetir
import * as THREE from 'three';
import '@fontsource-variable/rubik';
import './stil.css';
import { Sivi } from './akis.js';
import { Cizim } from './cizim.js';
import { Balik, balikYap } from './balik.js';
import { Cisimler, harfVar } from './cisim.js';
import { Komsular, bag, kiminUstune, icerikYeri } from './komsu.js';
import { Ses } from './ses.js';

const $ = (s) => document.querySelector(s);
const kis = (x, a, b) => Math.min(b, Math.max(a, x));
const kaba = matchMedia('(pointer: coarse)').matches;
const azHareket = matchMedia('(prefers-reduced-motion: reduce)').matches;
const kap = new URLSearchParams(location.search).has('kap'); // başka bir pencerenin açtığı boş kap
const kimlik = Math.random().toString(36).slice(2, 9);
const YER = 2200;

let W = innerWidth;
let H = innerHeight;
// Göz boyu ekrana göre: aynı ekrandaki bütün pencerelerde damlalar eş büyüklükte olsun
const h = kis(Math.sqrt((screen.availWidth * screen.availHeight) / 8600), 9, 21);
const ENCOK = 34000;
const sivi = new Sivi(W, H, h, ENCOK);
const cizim = new Cizim($('#tank'), ENCOK);
const cisim = new Cisimler(cizim.sahne);
const ses = new Ses();
const bm = balikYap();
cizim.sahne.add(bm.g);
let balik = null; // balık tektir: ya burada ya komşuda
const boyL = () => kis(Math.min(W * 0.3, H * 0.27), 92, 215);
const litre = (px2) => (px2 * (2.54 / 96) ** 2 * 10) / 1000; // 96 piksel = 1 inç, cam 10 cm derin
const rakam = (x, k = 1) => x.toLocaleString('tr-TR', { minimumFractionDigits: k, maximumFractionDigits: k });

// ---- musluk ----
const celik = new THREE.MeshStandardMaterial({ color: '#e9eef2', metalness: 1, roughness: 0.14 });
const musluk = new THREE.Group();

{
  const bor = (p, r) =>
    new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map((q) => new THREE.Vector3(...q))), 40, r, 24),
      celik,
    );
  const sil = (r, y, b, x = 0, m = celik) => {
    const q = new THREE.Mesh(new THREE.CylinderGeometry(r, r, b, 32), m);
    q.position.set(x, y, 0);
    return q;
  };
  const kol = new THREE.Group();
  const k = new THREE.MeshPhysicalMaterial({ color: '#2341d8', roughness: 0.3, clearcoat: 0.8 });
  for (let i = 0; i < 4; i++) {
    const q = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.24, 6, 14), k);
    q.rotation.z = Math.PI / 2;
    const a = new THREE.Group();
    a.rotation.y = (i * Math.PI) / 2;
    q.position.x = 0.2;
    a.add(q);
    kol.add(a);
  }
  kol.add(new THREE.Mesh(new THREE.SphereGeometry(0.15, 24, 16), k));
  kol.position.set(-0.32, 0.52, 0.1);
  musluk.kol = kol;

  musluk.add(
    bor(
      [
        [-1.6, 0, 0],
        [-0.5, 0, 0],
        [0.05, 0, 0],
        [0.36, -0.08, 0],
        [0.45, -0.38, 0],
        [0.45, -0.58, 0],
      ],
      0.17,
    ),
    sil(0.23, -0.56, 0.16, 0.45),
    sil(0.12, 0.28, 0.4, -0.32),
    sil(0.25, 0, 0.44, -0.32),
    kol,
  );

  cizim.sahne.add(musluk);
}

let akiyor = false;
let akma = 0;
const agizX = () => musluk.position.x + 0.45 * musluk.scale.x;
const agizY = () => -musluk.position.y + 0.64 * musluk.scale.x;

function muslukAyar(a) {
  akiyor = a;
  const b = $('#musluk');
  b.setAttribute('aria-pressed', a);
  b.setAttribute('aria-label', a ? 'Musluğu kapat' : 'Musluğu aç');
}

$('#musluk').onclick = () => {
  muslukAyar(!akiyor);
  ses.tok();
};

// ---- tıpa ----
const yuva = { x: 0, r: 30 };

const tipaM = new THREE.Mesh(
  new THREE.CylinderGeometry(1, 0.8, 0.42, 40),
  new THREE.MeshPhysicalMaterial({ color: '#e8173a', roughness: 0.45, clearcoat: 0.4 }),
);

const halka = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.09, 12, 32), celik);
halka.position.y = 0.55;
tipaM.add(halka);
cizim.sahne.add(tipaM);
let tipaC = null;
let tikali = false;

function tipaCek() {
  tipaM.visible = false;
  tipaC = cisim.tipa(yuva.x, H - 26, yuva.r * 2);
  $('#tipa').setAttribute('aria-label', 'Tıpayı yerine tak');
  ses.tok();
  soyle(
    ['Tıpayı', 'çektin.'],
    balik ? 'Balık sana bakıyor.' : 'Su gidiyor. Geri takmak için deliğe dokun.',
    7,
  );
}

function tipaTak(balikTakti) {
  if (tipaC) {
    cisim.cikar(tipaC);
  }
  tipaC = null;
  tikali = false;
  tipaM.visible = true;

  $('#tipa').setAttribute('aria-label', 'Tıpayı çek');
  if (!balikTakti) {
    ses.tok();
  }
}

$('#tipa').onclick = () => (tipaC ? tipaTak() : tipaCek());

// ---- söz: duvardaki cümle ve yanındaki kısa not ----
let sozSon = 0;
let sozAn = '';
let sozSatir = null;
let notAn = '';
let ipucu = 0;
let ipucuAn = 0;
let dolduMu = !kap;

const kaynak = () =>
  kap && !dolduMu ? ['Bu pencere', 'boş.'] : kap ? ['Bu da', 'doldu.'] : ['Bu pencere', 'su dolu.'];

const duvarBas = (hemen) =>
  sozSatir &&
  cizim.duvarCiz(
    W / H < 0.75 && sozSatir.length === 2 && sozSatir[0].includes(' ')
      ? [...sozSatir[0].split(' '), sozSatir[1]]
      : sozSatir,
    hemen,
  );

function duvar(s) {
  const a = s.join(' ');
  if (a === sozAn) return;
  sozAn = a;
  sozSatir = s;
  duvarBas();
  $('#baslik').textContent = a;
}

function not(s) {
  if (s === notAn) return;
  notAn = s;
  const e = $('#soz');
  e.classList.add('gider');
  setTimeout(() => {
    e.textContent = notAn;
    e.classList.remove('gider');
  }, 230);
}

function soyle(s, n, sure = 6) {
  duvar(s);
  not(n);
  sozSon = an + sure;
  ipucuAn = an + sure;
}

const ipuclari = [
  () =>
    kaba
      ? 'İnanmıyorsan telefonu eğ ya da parmağınla karıştır.'
      : 'İnanmıyorsan pencereyi başlığından tutup salla.',
  () => (kaba ? 'Suya dokun, yem düşsün.' : 'Klavyede bir harfe bas.'),
  () => (kaba ? 'Harf atarsan yüzer. Silersen balık yer.' : 'Pencereyi daralt. Su aynı su, boyu uzar.'),
  () =>
    `Şu an ekranında ${rakam(litre(sivi.n * sivi.alan))} litre su var. ${rakam(litre(sivi.n * sivi.alan))} kilo eder.`,
  () =>
    balik
      ? 'Balık hafızası üç saniye değildir. Öğrendiğini aylarca unutmaz.'
      : 'Balık öbür pencerede. İki pencereyi yan yana getir, belki gelir.',
  () => (kaba ? 'Tıpa sağ altta. Çekmesen iyi olur.' : 'Bir pencere daha aç, bunun yanına getir.'),
  () => (kaba ? 'Musluk çalışıyor.' : 'Suya bir dosya bırak. Kâğıttan gemi olur, içini açıp okumam.'),
  () => 'Tıpa sağ altta. Çekmesen iyi olur.',
];

function ipucuIsle() {
  if (sozSon && an > sozSon) {
    sozSon = 0;
    duvar(kaynak());
  }
  if (an < ipucuAn || kap) return;
  not(ipuclari[ipucu++ % ipuclari.length]());
  ipucuAn = an + 10;
}

// ---- boyut ----
function yerlestir() {
  const o = W < 760 ? 44 : 62;
  musluk.scale.setScalar(o);
  musluk.position.set(o * 0.85, -o * 1.12, 0);
  Object.assign($('#musluk').style, { left: 0, top: 0, width: `${o * 1.75}px`, height: `${o * 1.95}px` });
  yuva.r = W < 760 ? 25 : 32;
  yuva.x = Math.round(W - (W < 760 ? 92 : 128));

  tipaM.scale.setScalar(yuva.r);
  tipaM.position.set(yuva.x, -(H - yuva.r * 0.16), 0);
  tipaM.rotation.x = 0.25;

  Object.assign($('#tipa').style, {
    left: `${yuva.x - yuva.r * 1.4}px`,
    top: `${H - yuva.r * 2.1}px`,
    width: `${yuva.r * 2.8}px`,
    height: `${yuva.r * 2.1}px`,
  });
  if (balik) {
    balik.L = boyL();
  }
  // Ölçü kabı çizgileri: pencere daraldıkça aynı litre yukarı çıkar
  const tam = litre(W * H);
  const adim = [0.1, 0.2, 0.5, 1, 2, 5, 10].find((a) => tam / a <= 11) ?? 20;
  let s = '';
  for (let l = adim / 2, i = 1; l < tam; l += adim / 2, i++) {
    const y = H - (l / tam) * H;
    if (y > (W < 760 ? 160 : 90)) {
      s += `<i class="${i % 2 ? '' : 'b'}" data-l="${rakam(l, adim < 1 ? 1 : 0)}" style="top:${y - 1}px"></i>`;
    }
  }
  $('#cetvel').innerHTML = s;
}

function boyut(dx = 0, dy = 0) {
  const W0 = W;
  const H0 = H;
  W = innerWidth;
  H = innerHeight;
  if (W !== W0 || H !== H0) {
    sivi.yeniBoyut(W, H, dx, dy);
    if (balik) {
      balik.x *= Math.min(1, W / W0);
      balik.y += H - H0;
    }
  }
  cizim.boyutla(W, H, h);
  cisim.boyutla(W, H, W0, H0);
  yerlestir();
  duvarBas(true);
}

// ---- komşu pencereler ----
const komsu = new Komsular(kimlik, mesaj);

let yer = icerikYeri(window);
let hizP = [0, 0];
let dokulen = 0;
let sayac = 0;
let bagli = false;
let gecis = null;
let ortak = null;
let gezi = 14;

const giden = new Map();

const gonder = (o, x, y, vx, vy) => {
  let l = giden.get(o.id);
  if (!l) {
    giden.set(o.id, (l = []));
  }
  l.push(x + yer[0], y + yer[1], vx, vy);
};

function mesaj(m) {
  if (m.t === 'kim') {
    bildir();
  } else if (m.t === 'su') {
    for (let i = 0; i < m.a.length; i += 4) {
      const x = kis(m.a[i] - yer[0], sivi.r, W - sivi.r);
      const y = m.a[i + 1] - yer[1];
      if (!sivi.ekle(x, y < 0 ? -Math.random() * h * 3 : Math.min(H - sivi.r, y), m.a[i + 2], m.a[i + 3])) {
        dokulen++;
      }
    }
  } else if (m.t === 'balik') {
    balikGeldi(m.s, m.neden);
  } else if (m.t === 'cagir' && balik && document.hidden) {
    balikYolla(m.id, 'cagir');
  } else if (m.t === 'imlec') {
    ortak = { x: m.x, y: m.y, an };
  }
}

function bildir() {
  komsu.yolla('ben', {
    r: yer,
    sol: sivi.ortYuzey(0, 90) + yer[1],
    sag: sivi.ortYuzey(W - 90, W) + yer[1],
    ort: sivi.ortYuzey() + yer[1],
    bos: sivi.n * sivi.alan < 0.02 * W * H,
    derin: H - sivi.ortYuzey(),
    balik: !!balik,
    gizli: document.hidden,
    kap,
  });
}

function balikGeldi(s, neden) {
  if (balik) return;
  balik = new Balik(bm, boyL());
  Object.assign(balik, {
    vx: s.vx,
    vy: s.vy,
    yon: s.yon,
    don: s.yon > 0 ? 0 : Math.PI,
    sersem: s.sersem ?? 0,
  });
  const icte = neden === 'gecis';
  balik.x = icte ? kis(s.gx - yer[0], -balik.L * 0.4, W + balik.L * 0.4) : W / 2;
  balik.y = icte ? kis(s.gy - yer[1], 40, H - balik.L * 0.2) : H * 0.75;
  gezi = 16;
  gecis = null;
  if (neden === 'gecis') {
    soyle(['Balık', 'geldi.'], 'Yan pencereden yüzerek geçti. Yüklenmedi, kopyalanmadı.', 6);
  } else if (neden === 'cagir') {
    not('Balık öbür sekmedeydi, buraya geçti.');
  } else if (neden === 'kapandi') {
    soyle(['Balık', 'geri döndü.'], 'Öbür pencere kapanınca buraya atladı.', 6);
  }
  $('#tank').setAttribute('aria-label', 'Su dolu bir akvaryum, içinde turuncu bir Japon balığı yüzüyor.');
}

function balikYolla(kime, neden) {
  komsu.yolla('balik', { kime, neden, s: { ...balik.durum(), gx: balik.x + yer[0], gy: balik.y + yer[1] } });

  balik = null;
  bm.g.visible = false;
  gecis = null;

  if (neden === 'gecis' && !kap) {
    soyle(['Balık', 'yan', 'pencerede.'], 'Su nereye giderse o da oraya gider.', 6);
  }
}

let hizli = 0;

function pencereIsle(dt) {
  const y = icerikYeri(window);
  const dx = y[0] - yer[0];
  const dy = y[1] - yer[1];
  const boy = y[2] !== W || y[3] !== H;

  yer = y;

  if (boy) {
    boyut(dx, dy);
    hizP = [0, 0];
  } else {
    // Pencere hızlanınca su geride kalır
    const isinlandi = Math.hypot(dx, dy) > 380; // sürüklenmedi, başka yere kondu
    const hedef = isinlandi ? [0, 0] : [dx / dt, dy / dt];
    const v0 = [...hizP];
    for (const i of [0, 1]) {
      hizP[i] += (kis(hedef[i], -5000, 5000) - hizP[i]) * 0.3;
    }
    const a = kis(hizP[0] - v0[0], -700, 700);
    const b = kis(hizP[1] - v0[1], -700, 700);
    if (Math.abs(a) + Math.abs(b) > 1) {
      sarsil(a, b);
    }
  }

  // Komşularla su alışverişi
  sivi.kapi.sol = sivi.kapi.sag = null;
  bagli = false;
  gecis = null;
  const imX = ortak && an - ortak.an < 2.5 ? ortak : null;

  for (const o of komsu.gorunen) {
    const b = bag(yer, o.r);
    const ters = b ? null : bag(o.r, yer);
    if (!b && !ters) continue;
    bagli = true;
    const y0 = (b ?? ters).y[0] - yer[1];
    const y1 = (b ?? ters).y[1] - yer[1];

    if (b && b.tur !== 'ic') {
      const benim = b.tur === 'sag' ? sivi.ortYuzey(W - 90, W) : sivi.ortYuzey(0, 90);
      const onun = (b.tur === 'sag' ? o.sol : o.sag) - yer[1];
      if (benim < onun - 9) {
        sivi.kapi[b.tur] = [Math.max(-1, y0), y1 >= H - 4 ? H + 9 : y1];
        sivi.kapi[b.tur].o = o;
      }
    } else if (b && sivi.ortYuzey() < o.ort - yer[1] - 9) {
      // Pencere suyun içine daldı: içindeki su ona dolar
      const x0 = o.r[0] - yer[0];
      const x1 = x0 + o.r[2];
      for (let i = sivi.n - 1, k = 0; i >= 0 && k < 90; i -= 3) {
        const px = sivi.p[i * 2];
        const py = sivi.p[i * 2 + 1];
        if (px > x0 && px < x1 && py > y0 && py < y1) {
          gonder(o, px, py, sivi.v[i * 2], sivi.v[i * 2 + 1]);
          sivi.sil(i);
          k++;
        }
      }
    }

    // Balık: imleç öbür penceredeyse ya da canı isterse geçer
    if (balik && o.derin > 130 && !o.balik) {
      const [ox, oy, ow, oh] = o.r;
      const orada =
        imX &&
        imX.x > ox &&
        imX.x < ox + ow &&
        imX.y > oy &&
        imX.y < oy + oh &&
        !(imlec && an - imlec.an < 1);

      if (orada || gezi < 0) {
        const sag = b ? b.tur === 'sag' : ox + ow / 2 > yer[0] + W / 2;
        const ic = b?.tur === 'ic';
        const yy = kis(
          balik.y,
          Math.max(y0, sivi.ortYuzey(), o.ort - yer[1]) + balik.L * 0.35,
          Math.min(H, y1) - balik.L * 0.25,
        );
        gecis = {
          x: ic ? ox + ow / 2 - yer[0] : sag ? W + balik.L : -balik.L,
          y: ic ? kis(oy + oh * 0.6 - yer[1], sivi.ortYuzey() + 60, H - 60) : yy,
        };
        const gx = balik.x + yer[0];

        if (
          ic
            ? gx > ox + 30 && gx < ox + ow - 30 && balik.y > y0 && balik.y < y1
            : sag
              ? balik.x > W + balik.L * 0.25
              : balik.x < -balik.L * 0.25
        ) {
          balikYolla(o.id, 'gecis');
          continue;
        }
      }
    }
  }
}

function sarsil(a, b) {
  sivi.vur(-a, -b);
  cisim.sars(a, b);
  balik?.sars(a, b);

  hizli = Math.min(3000, hizli + Math.hypot(a, b));
}

function cikanlar() {
  const c = sivi.cikan;
  const l = komsu.gorunen;

  for (let i = 0; i < c.length; i += 4) {
    const x = c[i];
    const y = c[i + 1];
    const o =
      (x < 2 && sivi.kapi.sol?.o) ||
      (x > W - 2 && sivi.kapi.sag?.o) ||
      (l.length && kiminUstune(x + yer[0], y + yer[1], l));

    if (o) {
      gonder(o, x, y, c[i + 2], c[i + 3]);
    } else {
      dokulen++;
    }
  }

  for (const [id, a] of giden) {
    komsu.yolla('su', { kime: id, a: new Float32Array(a) });
  }
  giden.clear();
}

// Yeni pencere: yanda yer varsa yana, yoksa suyun içine
$('#pencere').onclick = () => {
  const e = 420;
  const ek = outerHeight - innerHeight;
  const sagB = screen.availLeft + screen.availWidth - (screenX + outerWidth);
  const solB = screenX - screen.availLeft;

  let x;
  let y = screenY;
  let w = e;
  let b = Math.min(innerHeight, screen.availHeight - 90);

  if (sagB >= 300) {
    x = screenX + outerWidth;
    w = Math.min(e, sagB);
  } else if (solB >= 300) {
    w = Math.min(e, solB);
    x = screenX - w;
  } else {
    b = Math.round(innerHeight * 0.5);
    x = screenX + outerWidth - e - 170;
    y = screenY + ek + innerHeight - b - 110;
  }

  const p = window.open(
    `${location.pathname}?kap`,
    `kap${Date.now()}`,
    `popup,width=${Math.round(w)},height=${Math.round(b)},left=${Math.round(x)},top=${Math.round(y)}`,
  );

  if (!p) {
    soyle(
      ['Pencere', 'açılmadı.'],
      'Tarayıcı engelledi. Adres çubuğundan açılır pencerelere izin verebilirsin.',
      8,
    );
  } else {
    soyle(
      ['İki pencere,', 'tek su.'],
      sagB >= 300 || solB >= 300
        ? 'Yan yana durdukça su seviyeleri eşitlenir.'
        : 'Kova gibi daldı. Dolunca tutup dışarı çek.',
      9,
    );
  }
};

addEventListener('pagehide', () => {
  const o = komsu.gorunen.find((q) => !q.kap) ?? komsu.gorunen[0];
  if (balik && o) {
    komsu.yolla('balik', { kime: o.id, neden: 'kapandi', s: balik.durum() });
  }
  komsu.yolla('gitti');
});

let gizlendi = 0;
const simge = $('link[rel=icon]');

document.addEventListener('visibilitychange', () => {
  bildir();
  if (document.hidden) {
    gizlendi = Date.now();
    document.title = balik ? 'Balık camdan bakıyor' : 'Su bekliyor';
    if (ses.acik) {
      ses.c.suspend();
    }
    return;
  }
  if (ses.acik) {
    ses.c.resume();
  }
  const dk = Math.round((Date.now() - gizlendi) / 60000);
  if (balik && dk >= 1) {
    soyle(kaynak(), `${dk} dakika yoktun. Balık bütün o süre cama baktı.`, 8);
  }
  if (!balik) {
    balikAra();
  }
});

const balikAra = () => {
  if (!balik && !document.hidden && ![...komsu.liste.values()].some((o) => o.balik && !o.gizli)) {
    komsu.yolla('cagir');
  }
};

// ---- yem, harf, gemi ----
const yemler = [];
const kabar = [];

const yemG = new THREE.InstancedMesh(
  new THREE.SphereGeometry(1, 10, 8),
  new THREE.MeshStandardMaterial({ color: '#7a3b12', roughness: 0.9 }),
  60,
);

const kabG = new THREE.InstancedMesh(
  new THREE.SphereGeometry(1, 16, 12),
  new THREE.MeshPhysicalMaterial({
    color: '#fff',
    roughness: 0.02,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  }),
  90,
);

for (const g of [yemG, kabG]) {
  g.frustumCulled = false;
  cizim.sahne.add(g);
}

const kabarcik = (x, y, r) => {
  if (kabar.length < 90) {
    kabar.push({ x, y, r, f: Math.random() * 6 });
  }
};

function yemAt(x, y) {
  for (let i = 0; i < 3 && yemler.length < 60; i++) {
    yemler.push({
      x: kis(x + (i - 1) * 16 + Math.random() * 8, 12, W - 12),
      y: y - Math.random() * 14,
      vy: 0,
      yas: 0,
    });
  }
}

let harfX = 0;
let silinen = null;
let harfDedi = false;

function harfAt(k) {
  const boy = kis(Math.min(W, H) * 0.13, 58, 118);
  const c = k.toLocaleUpperCase('tr');
  if (harfX < boy * 0.6 || harfX > W - boy * 0.6) {
    harfX = Math.max(boy * 0.7, (W < 760 ? 0.12 : 0.16) * W);
  }
  if (c === ' ') {
    harfX += boy * 0.5;
    return;
  }
  if (!harfVar(c)) return;
  if (cisim.l.filter((q) => q.tur === 'harf').length >= 42) {
    cisim.cikar(cisim.l.find((q) => q.tur === 'harf'));
  }
  const n = cisim.harf(c, harfX, -boy * 0.6, boy);
  harfX += n.w * 0.5 + boy * 0.42;
  if (!harfDedi) {
    harfDedi = true;
    not('Harfler yüzer. Silersen balık yer.');
    ipucuAn = an + 9;
  }
}

function harfSil() {
  if (silinen) return;
  const l = cisim.l.filter((q) => q.tur === 'harf');
  if (!l.length) return;
  if (balik) {
    silinen = l.at(-1);
  } else {
    cisim.cikar(l.at(-1));
  }
}

const gemiAt = (ad, x) => {
  cisim.gemi(ad, kis(x, 90, W - 90), 60, kis(W * 0.2, 130, 210));
  not(`${ad.length > 26 ? 'Dosyan' : ad} artık bir gemi. İçini açmadım, bir yere de göndermedim.`);
  ipucuAn = an + 9;
};

addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.target.id === 'klavye') return;
  if (e.key === 'Backspace') {
    e.preventDefault();
    harfSil();
  } else if (e.key.length === 1 && !(e.key === ' ' && e.target.tagName === 'BUTTON')) {
    harfAt(e.key);
  }
});

addEventListener('paste', (e) =>
  [...(e.clipboardData?.getData('text') ?? '')].slice(0, 32).forEach((k, i) => setTimeout(harfAt, i * 70, k)),
);
const kl = $('#klavye');

kl.addEventListener('beforeinput', (e) => {
  e.preventDefault();
  if (e.inputType === 'deleteContentBackward') {
    harfSil();
  } else {
    [...(e.data ?? '')].slice(-1).forEach(harfAt);
  }
});

kl.value = '  ';
$('#yaz').onclick = () => {
  kl.focus();
};
addEventListener('dragover', (e) => {
  e.preventDefault();
});

addEventListener('drop', (e) => {
  e.preventDefault();
  const f = [...e.dataTransfer.files].slice(0, 5);
  if (f.length) {
    f.forEach((q, i) => gemiAt(q.name, e.clientX + i * 60));
  } else {
    const t = e.dataTransfer.getData('text').trim();
    if (t) {
      gemiAt(t.slice(0, 40), e.clientX);
    }
  }
});

// ---- el ----
const tuval = $('#tank');

let imlec = null;
let basili = null;
let elX = 0;
let elY = 0;

addEventListener(
  'pointermove',
  (e) => {
    elX = e.clientX;
    elY = e.clientY;

    const s = e.timeStamp / 1000;
    const i = imlec;
    const ds = i ? Math.max(0.004, s - i.s) : 1;

    const vx = i ? kis((elX - i.x) / ds, -1800, 1800) : 0;
    const vy = i ? kis((elY - i.y) / ds, -1800, 1800) : 0;
    imlec = { x: elX, y: elY, s, an, vx, vy, yeni: ds < 0.2 };
    if (basili) {
      basili.yol += Math.abs(vx * ds) + Math.abs(vy * ds);
      if (cisim.tut) {
        cisim.tut.x = elX;
        cisim.tut.y = elY;
      }
    } else {
      tuval.classList.toggle('tutar', !!cisim.bul(elX, elY));
    }
    if (komsu.liste.size) {
      komsu.yolla('imlec', { x: elX + yer[0], y: elY + yer[1] });
    }
  },
  { passive: true },
);

tuval.addEventListener('pointerdown', (e) => {
  tuval.setPointerCapture(e.pointerId);
  const c = cisim.bul(e.clientX, e.clientY);
  basili = { yol: 0, c };
  if (c) {
    cisim.tut = { c, x: e.clientX, y: e.clientY };
    tuval.classList.add('tuttu');
  }
});

const birak = (e) => {
  if (basili && !basili.c && basili.yol < 12 && e.type === 'pointerup') {
    yemAt(e.clientX, e.clientY);
    ses.kabarcik(600, 0.08);
  }
  basili = null;
  cisim.tut = null;
  tuval.classList.remove('tuttu');
  if (e.pointerType !== 'mouse') {
    imlec = null;
  }
};

tuval.addEventListener('pointerup', birak);
tuval.addEventListener('pointercancel', birak);
document.addEventListener('pointerleave', () => {
  imlec = null;
});

addEventListener(
  'wheel',
  (e) => {
    if (e.ctrlKey) return;
    const k = e.deltaMode ? 16 : 1;
    const a = kis(e.deltaX * k * 2.2, -260, 260);
    const b = kis(e.deltaY * k * 2.2, -260, 260);
    sarsil(a, b * 0.8);
  },
  { passive: true },
);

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

// ---- telefon: yerçekimi telefonun yönünden gelir ----
const yercek = { x: 0, y: YER, hx: 0, hy: YER };

if (kaba) {
  $('#pencere').hidden = true;
  $('#yaz').hidden = false;

  const dinle = () =>
    addEventListener('deviceorientation', (e) => {
      if (e.beta === null) return;

      const b = (e.beta * Math.PI) / 180;
      const g = (e.gamma * Math.PI) / 180;
      const a = -((screen.orientation?.angle ?? 0) * Math.PI) / 180;

      let x = Math.cos(b) * Math.sin(g);
      let y = Math.sin(b);
      [x, y] = [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
      const u = Math.max(0.35, Math.hypot(x, y));
      yercek.hx = (x / u) * YER;
      yercek.hy = (y / u) * YER;
    });

  if (typeof DeviceOrientationEvent !== 'undefined' && DeviceOrientationEvent.requestPermission) {
    const b = document.createElement('button');
    b.textContent = 'Eğince aksın';

    b.onclick = async () => {
      try {
        if ((await DeviceOrientationEvent.requestPermission()) === 'granted') {
          dinle();
          b.remove();
        }
      } catch {
        b.remove();
      }
    };

    $('#dugmeler').prepend(b);
  } else {
    dinle();
  }
}

// ---- döngü ----
let an = 0;
let once = 0;
let yavas = 0;
let dedi = {};

const M = new THREE.Matrix4();
const litreEl = $('#litre');

const birKez = (k, f, ara = 25) => {
  if ((dedi[k] ?? -99) + ara < an) {
    dedi[k] = an;
    f();
  }
};

function kare(ms) {
  const s = ms / 1000;
  const ham = once ? s - once : 1 / 60;
  const dt = kis(ham, 1 / 144, 1 / 45);

  once = s;
  an += Math.min(ham, 0.1);
  sayac++;

  if (an > 3) {
    yavas += ((ham > 0.024 ? 1 : 0) - yavas) * 0.01;
    if (yavas > 0.6 && cizim.dpr > 1) {
      cizim.dpr = Math.max(1, cizim.dpr - 0.5);
      yavas = 0;
      cizim.boyutla(W, H, h);
      duvarBas(true);
    }
  }
  sivi.itme.length = 0;
  {
    const k = 1 - Math.exp(-dt * 14);
    yercek.x += (yercek.hx - yercek.x) * k;
    yercek.y += (yercek.hy - yercek.y) * k;
  }
  pencereIsle(dt);
  if (sayac % 2 === 0 || giden.size) {
    bildir();
  }
  if (sayac % 60 === 0) {
    komsu.ayikla();
  }

  // Musluk
  if (akiyor) {
    musluk.kol.rotation.y += dt * 3 * Math.max(0, 1 - akma);
    akma = Math.min(1, akma + dt * 2);
    const n = Math.min(40, Math.round((((W * H * 0.55) / sivi.alan) * dt) / 14) + 3);
    const en = musluk.scale.x * 0.13;
    for (let i = 0; i < n; i++) {
      sivi.ekle(
        agizX() + (Math.random() * 2 - 1) * en,
        agizY() + Math.random() * 9,
        (Math.random() - 0.5) * 12,
        480,
      );
    }
    if (sivi.n >= ENCOK - 50) {
      muslukAyar(false);
      not('Bu kadar su yeter. Musluğu kapattım.');
      ipucuAn = an + 8;
    }
  } else {
    akma = Math.max(0, akma - dt * 2);
    musluk.kol.rotation.y -= dt * 3 * akma;
  }

  // El suyu iter
  if (imlec?.yeni) {
    sivi.itme.push({ x: imlec.x, y: imlec.y, r: 44, vx: imlec.vx, vy: imlec.vy, k: 0.55 });
    imlec.yeni = false;
  }

  // Tıpa deliği; su azalınca balık deliği kendi bedeniyle kapatır
  const boyu = H - sivi.ortYuzey();
  if (tipaC && balik && !tikali && boyu < balik.L * 0.75) {
    tikali = true;
    soyle(['Balık deliği', 'tıkadı.'], 'Musluğu açarsan çıkar, tıpayı da yerine takar.', 14);
  }
  if (tikali && !balik) {
    tikali = false;
  }
  if (tikali && boyu > balik.L * 1.5) {
    tipaTak(true);
    soyle(['Balık tıpayı', 'yerine taktı.'], 'Bir daha çekmesen iyi olur.', 7);
  }
  sivi.delik = tipaC && !tikali ? [yuva.x - yuva.r * 0.6, yuva.x + yuva.r * 0.6] : null;
  if (tipaC && !balik && sivi.n < 40) {
    birKez('bosaldi', () => soyle(['Bu pencere', 'boş.'], 'Tıpayı tak, musluğu aç. Baştan başlarız.', 9));
  }

  const c0 = dokulen;
  // Balık ve cisimler suyu iter, sonra su adımını atar
  let don = null;

  if (balik) {
    bm.g.visible = true;
    gezi -= bagli ? dt : 0;
    const el = imlec && an - imlec.an < 3.2 && imlec.y > sivi.yuzeyde(imlec.x) + 10 ? imlec : null;

    don = balik.guncelle(dt, {
      sivi,
      W,
      H,
      yemler,
      imlec: el,
      hedefHarf: silinen ? { x: silinen.b.position.x, y: silinen.b.position.y, r: silinen.r } : null,
      delik: tikali ? { x: yuva.x + 4, y: H - balik.L * 0.4 } : null,
      gecis,
      ye: (n, q) => {
        ses.kabarcik(520, 0.09);
        for (let i = 0; i < (n === 'harf' ? 9 : 2); i++) {
          kabarcik(q.x + (Math.random() - 0.5) * 20, q.y, 2 + Math.random() * 5);
        }

        if (n === 'yem') {
          yemler.splice(yemler.indexOf(q), 1);
        } else if (silinen) {
          const c = silinen;
          silinen = null;
          c.yendi = true;
          birKez(
            'yedi',
            () => {
              not(`Balık “${c.ch}” harfini yedi.`);
              ipucuAn = an + 7;
            },
            6,
          );
        }
      },
    });

    if (don.suda && Math.random() < dt * 0.7) {
      kabarcik(don.bx, balik.y, 2 + Math.random() * 3);
    }
    if (balik.karada > 1.2) {
      birKez('karada', () => soyle(['Balık', 'karada kaldı.'], 'Musluk sol üstte. Acele et.', 6));
    }
  } else {
    bm.g.visible = false;
  }

  for (const c of [...cisim.l]) {
    if (c.yendi) {
      c.olc -= dt * 4;
      if (c.olc <= 0.05) {
        cisim.cikar(c);
      }
    }
  }
  cisim.guncelle(dt, sivi, yercek.x, yercek.y);
  sivi.adim(dt, yercek.x, yercek.y);
  cikanlar();

  // Yem ve kabarcık
  const o = {};

  for (const y of [...yemler]) {
    sivi.ornek(y.x, y.y, o);
    y.yas += dt;
    if (o.su > 0.3) {
      y.vy += (46 + o.vy * 0.6 - y.vy) * 0.2;
      y.x += o.vx * 0.6 * dt;
    } else {
      y.vy += YER * dt;
    }
    y.x = kis(y.x, 6, W - 6);
    y.y = Math.min(H - 6, y.y + y.vy * dt);
    if (y.yas > 25) {
      yemler.splice(yemler.indexOf(y), 1);
    }
  }

  for (const b of [...kabar]) {
    sivi.ornek(b.x, b.y, o);
    b.f += dt * 7;
    b.y -= (60 + b.r * 11) * dt - o.vy * dt * 0.6;
    b.x += (Math.sin(b.f) * 14 + o.vx * 0.7) * dt;
    if (o.su < 0.4 || b.y < 0) {
      kabar.splice(kabar.indexOf(b), 1);
    }
  }

  for (const [g, l, r] of [
    [yemG, yemler, () => 4.6],
    [kabG, kabar, (b) => b.r],
  ]) {
    l.forEach((q, i) => {
      const k = r(q);
      g.setMatrixAt(i, M.makeScale(k, k, k).setPosition(q.x, -q.y, 40));
    });
    g.count = l.length;
    g.instanceMatrix.needsUpdate = true;
  }

  if (akiyor && Math.random() < 0.3) {
    const x = agizX();
    const y = sivi.yuzeyde(x);
    if (H - y > 60) {
      kabarcik(x + (Math.random() - 0.5) * 50, y + 30 + Math.random() * 60, 2 + Math.random() * 5);
    }
  }

  // Olan biteni duvara yaz
  hizli *= Math.exp(-dt * 1.6);

  if (hizli > 1700 && an > 2 && boyu > 90) {
    birKez(
      'salla',
      () =>
        soyle(
          balik ? ['Dur,', 'balık var!'] : ['Dökülecek!'],
          balik ? 'Başı döndü. Birazdan geçer.' : 'Yavaş taşı.',
          4.5,
        ),
      18,
    );
  }

  if (dokulen - c0 > 0) {
    dokum += dokulen - c0;
  }

  if (dokum > 700 && !tipaC) {
    birKez(
      'tasti',
      () =>
        soyle(
          ['Yerler', 'ıslandı.'],
          `${rakam(litre(dokulen * sivi.alan))} litre su ekranın dışına döküldü. Paspas bende yok.`,
          7,
        ),
      30,
    );

    dokum = 0;
  }

  dokum *= 0.995;
  if (kap && !dolduMu && boyu > H * 0.2) {
    dolduMu = true;
    soyle(
      ['Bu da', 'doldu.'],
      kis(komsu.liste.size, 0, 1) ? 'Bu pencereyi uzaklaştır, suyu da götür.' : 'Musluk burada da çalışıyor.',
      9999,
    );
  }
  ipucuIsle();

  // Ölçü
  if (sayac % 6 === 0) {
    const l = litre(sivi.n * sivi.alan);
    litreEl.textContent = `${rakam(l)} L`;
    litreEl.style.transform = `translateY(${kis(H - (sivi.n * sivi.alan) / W - 15, W < 760 ? 130 : 84, H - 32)}px)`;
  }

  if (sayac % 90 === 0) {
    document.title = balik
      ? balik.sersem > 0.5
        ? 'Balığın başı dönüyor'
        : tikali
          ? 'Balık deliği tıkadı'
          : sozAn.replace(/\.$/, '')
      : kap && !dolduMu
        ? 'Boş pencere'
        : 'Balık yan pencerede';
  }

  ses.isle(sivi.hareket(), akiyor);
  cizim.ciz(sivi, dt, azHareket ? an * 0.25 : an);
}

let dokum = 0;

// ---- başla ----
async function basla() {
  await Promise.all([
    document.fonts.load('900 80px "Rubik Variable"', 'Bu şğİ'),
    document.fonts.load('600 20px "Rubik Variable"', 'a'),
  ]).catch(() => {});
  boyut();
  if (!kap) {
    sivi.doldur(H * 0.56);
  }
  komsu.yolla('kim');
  await new Promise((r) => setTimeout(r, 260));
  const varOlan = [...komsu.liste.values()];
  if (!kap && !varOlan.some((o) => o.balik)) {
    balik = new Balik(bm, boyL());
    balik.x = -balik.L * 0.2;
    balik.y = H * 0.72;
  } else if (!kap) {
    balikAra();
  }
  duvar(kaynak());
  if (kap) {
    not('Suyu yandaki pencereden al ya da musluğu aç.');
  }
  // Balığın sahibi ortadan kaybolduysa en küçük kimlikli pencere onu sahiplenir
  let yok = 0;

  setInterval(() => {
    if (document.hidden) {
      bildir();
      return;
    }
    const l = [...komsu.liste.values()];
    yok = !balik && !l.some((o) => o.balik) ? yok + 1 : 0;
    if (yok >= 3 && l.filter((o) => !o.gizli).every((o) => o.id > kimlik) && H - sivi.ortYuzey() > 130) {
      yok = 0;
      balikGeldi({ vx: 0, vy: 0, yon: 1 }, '');
    }
  }, 1000);

  cizim.r.setAnimationLoop(kare);
}

basla();

if (import.meta.env.DEV) {
  window.__su = {
    sivi,
    cisim,
    komsu,
    sarsil,
    soyle,
    harfAt,
    get balik() {
      return balik;
    },
    get yer() {
      return yer;
    },
    get W() {
      return W;
    },
  };
}
