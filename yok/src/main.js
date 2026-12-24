// Yok: kartları sırayla yürütür, düğmeleri ve gizli değişimi yönetir
import './stil.css';
import { css, hex, renkAdi } from './renk.js';
import { cevre, olcek, kaydir } from './kayma.js';
import { SAHNE } from './sahne/hepsi.js';

const $ = (q) => document.querySelector(q);
const kart = $('#kart');
const tuval = $('#tuval');
const yazi = $('#yazi');
const dugme = $('#dugme');
const nav = $('#halka');
const olcer = $('#olcer');
const tara = $('#tara');

const c = tuval.getContext('2d', { willReadFrequently: false });

let si = 0;
let ai = 0;
let gorulen = 0;
let son = performance.now();
let kirli = true;
let imlec = null;

// k: sahnelerin gördüğü tek nesne
const k = {
  c,
  w: 0,
  h: 0,
  d: 1,
  t: 0,
  ta: 0,
  adim: 0,
  veri: {},
  kayma: 0,
  kaymaOnizle: null,
  ciz: () => (kirli = true),
  ileri: () => adimaGit(ai + 1),
  adimaGit: (n) => adimaGit(n),
  sahneye: (n) => sahneye(n),
  oku: () => c.getImageData(0, 0, tuval.width, tuval.height).data,
  yaz: (h) => {
    yazi.innerHTML = h;
  },
  dugmeler: (l) => dugmeler(l),
  azalt: matchMedia('(prefers-reduced-motion: reduce)').matches,
};

const S = () => SAHNE[si];
const A = () => S().adimlar[ai];
const deger = (q) => (typeof q === 'function' ? q(k) : q);

function boyutla() {
  const w = kart.clientWidth;
  const h = kart.clientHeight;
  if (!w || !h) return;
  const d = Math.min(2, Math.max(1, devicePixelRatio || 1));
  k.w = w;
  k.h = h;
  k.d = d;
  tuval.width = Math.round(w * d);
  tuval.height = Math.round(h * d);
  S().boyut?.(k);
  kirli = true;
}

new ResizeObserver(boyutla).observe(kart);

function dugmeler(l) {
  const vardi = dugme.contains(document.activeElement);

  dugme.replaceChildren(
    ...(l ?? []).map((q) => {
      if (q.surgu) {
        const s = document.createElement('label');
        s.className = 'surgu';
        const i = Object.assign(document.createElement('input'), {
          type: 'range',
          min: 0,
          max: 1000,
          value: (q.deger ?? 1) * 1000,
        });
        i.setAttribute('aria-label', q.surgu.join(' – '));
        i.oninput = () => {
          q.fn(i.value / 1000);
          kirli = true;
        };
        s.append(q.surgu[0], i, q.surgu[1]);
        return s;
      }

      const b = document.createElement('button');
      b.textContent = q[0];
      if (q[2]?.ince) {
        b.className = 'ince';
      }

      if (q[2]?.tut) {
        const ac = (e) => {
          e.preventDefault?.();
          b.classList.add('basili');
          q[1](true, k);
        };
        const kap = () => {
          if (b.classList.contains('basili')) {
            b.classList.remove('basili');
            q[1](false, k);
          }
        };
        b.onpointerdown = (e) => {
          ac(e);
          b.focus({ preventScroll: true });
          try {
            b.setPointerCapture(e.pointerId);
          } catch {
            /* yapay olay */
          }
        };
        b.onpointerup = b.onpointercancel = b.onblur = kap;
        b.onkeydown = (e) => {
          if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault();
            if (!e.repeat) {
              ac(e);
            }
          }
        };
        b.onkeyup = kap;
        b.oncontextmenu = (e) => e.preventDefault();
      } else {
        b.onclick = () => (q[1] ? q[1](k) : ilerle());
      }

      return b;
    }),
  );

  if (vardi) {
    dugme.querySelector('button')?.focus({ preventScroll: true });
  }
}

function ilerle() {
  if (ai + 1 < S().adimlar.length) {
    adimaGit(ai + 1);
  } else {
    sahneye(si + 1);
  }
}

function adimaGit(n) {
  ai = n;
  k.adim = n;
  k.ta = 0;
  const a = A();
  a.ilk?.(k);
  yazi.innerHTML = deger(a.y) ?? '';
  dugmeler(deger(a.d) ?? []);
  document.body.classList.toggle('sessiz', !!a.sessiz);
  document.body.classList.toggle('son', !!a.son);
  olcer.classList.remove('var');
  kirli = true;
}

function sahneye(n) {
  si = (n + SAHNE.length) % SAHNE.length;
  gorulen = Math.max(gorulen, si);
  k.t = 0;
  k.veri = {};
  k.kaymaOnizle = null;
  k.gorulen = gorulen;
  kart.style.background = S().zemin;
  S().kur?.(k);
  S().boyut?.(k);
  adimaGit(0);
  halkalar();
}

// Harfi okunmayan ne varsa sayar: süre isteyen sayım bir çizgi gibi kartı tarar
k.tara = (fn) => {
  dugmeler([]);
  tara.classList.remove('git');
  void tara.offsetWidth;
  tara.classList.add('git');
  const s = si;
  setTimeout(() => {
    if (s === si) {
      fn(k.oku());
    }
  }, 1100);
};

// Landolt halkaları: göz kartındaki gibi küçülür, görülen kart kapanır
function halkalar() {
  if (!nav.children.length) {
    nav.append(
      ...SAHNE.map((s, i) => {
        const b = document.createElement('button');
        const r = 10.5 - i * 0.72;
        b.innerHTML = `<svg width="24" height="24" viewBox="-12 -12 24 24" aria-hidden="true"><circle class="g" r="${(r * 0.8).toFixed(2)}" stroke-width="${(r * 0.4).toFixed(2)}" pathLength="100" transform="rotate(${[36, 126, 216, 306][(i * 3 + 1) % 4]})"/></svg>`;
        b.setAttribute('aria-label', s.ad);
        b.title = s.ad;
        b.onclick = () => sahneye(i);
        return b;
      }),
    );
  }

  [...nav.children].forEach((b, i) => {
    b.className = i === si ? 'simdi' : i < gorulen || (i <= gorulen && i !== si) ? 'bitti' : '';
    if (i === si) {
      b.setAttribute('aria-current', 'step');
    } else {
      b.removeAttribute('aria-current');
    }
  });
}

// İşaretçi
const yer = (e) => {
  const r = kart.getBoundingClientRect();
  return [((e.clientX - r.left) / r.width) * k.w, ((e.clientY - r.top) / r.height) * k.h];
};

kart.addEventListener('pointerdown', (e) => {
  try {
    kart.setPointerCapture(e.pointerId);
  } catch {
    /* yapay olay */
  }
  S().bas?.(k, ...yer(e));
  kirli = true;
  olc(e);
});

kart.addEventListener('pointermove', (e) => {
  S().oyna?.(k, ...yer(e));
  olc(e);
});

kart.addEventListener('pointerup', (e) => {
  S().birak?.(k, ...yer(e));
  kirli = true;
  if (e.pointerType !== 'mouse') {
    olcer.classList.remove('var');
  }
});

kart.addEventListener('pointerleave', () => {
  olcer.classList.remove('var');
  imlec = null;
});

function olc(e) {
  if (!A().olc || (e.pointerType !== 'mouse' && !e.buttons)) return;
  imlec = e;
}

function olcCiz() {
  if (!imlec) return;
  const e = imlec;
  const [x, y] = yer(e);
  imlec = null;
  if (x < 0 || y < 0 || x >= k.w || y >= k.h || !A().olc) return;
  const q = c.getImageData(Math.floor(x * k.d), Math.floor(y * k.d), 1, 1).data;
  olcer.children[0].style.background = css(q);
  olcer.children[1].textContent = `${renkAdi(q)} ${hex(q)}`;
  olcer.classList.add('var');
  const r = olcer.getBoundingClientRect();
  const dokun = e.pointerType !== 'mouse';
  olcer.style.transform = `translate(${Math.min(innerWidth - r.width - 6, Math.max(6, e.clientX + (dokun ? -r.width / 2 : 18)))}px, ${Math.max(6, e.clientY + (dokun ? -84 : 18))}px)`;
}

addEventListener('keydown', (e) => {
  if (e.target.matches?.('input')) return;
  if (S().tus?.(k, e)) {
    e.preventDefault();
    return;
  }
  if (e.key === 'ArrowRight') {
    sahneye(Math.min(SAHNE.length - 1, si + 1));
  } else if (e.key === 'ArrowLeft') {
    sahneye(Math.max(0, si - 1));
  } else if ((e.key === ' ' || e.key === 'Enter') && !e.target.closest?.('button')) {
    e.preventDefault();
    dugme.querySelector('button')?.click();
  }
});

function kare(z) {
  const dt = Math.min(0.1, (z - son) / 1000);
  son = z;
  k.t += dt;
  k.ta += dt;
  const a = A();

  if (si < SAHNE.length - 2) {
    k.kayma = kaydir(
      k.kayma,
      Math.min(1, (si + Math.min(1, k.t / 45)) / (SAHNE.length - 3)),
      si === 0 ? 0 : dt,
    );
  }
  const p = k.kaymaOnizle ?? k.kayma;
  document.documentElement.style.setProperty('--cevre', css(cevre(p)));
  kart.style.transform = `scale(${olcek(p).toFixed(5)})`;

  if (a.oto && k.ta > deger(a.oto)) {
    ilerle();
  }
  if (kirli || deger(S().canli)) {
    kirli = false;
    c.setTransform(k.d, 0, 0, k.d, 0, 0);
    S().ciz(k, dt);
  }
  olcCiz();
  requestAnimationFrame(kare);
}

if (import.meta.env.DEV) {
  window.yok = {
    k,
    git: sahneye,
    adim: adimaGit,
    SAHNE,
    get s() {
      return [si, ai];
    },
  };
}

boyutla();
sahneye(0);
document.fonts.ready.then(() => {
  kirli = true;
});
requestAnimationFrame(kare);
