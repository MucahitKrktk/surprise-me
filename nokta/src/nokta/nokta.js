// Bot Nokta’nın bedeni: hareketi, balonu ve cümleden kaçışı
import { Beden } from './beden.js';
import { Zihin } from './zihin.js';
import { GIRIS_SOZU } from './bilgi.js';
import { DUNYALAR } from '../dunyalar.js';

const ANAHTAR = 'nokta-hafiza';

const oku = () => {
  try {
    return JSON.parse(localStorage.getItem(ANAHTAR)) ?? {};
  } catch {
    return {};
  }
};

export class Nokta {
  constructor({ eylem, baglam, sakin }) {
    this.el = document.getElementById('nokta');
    this.balon = document.getElementById('balon');
    this.panel = document.getElementById('sohbet');
    this.akis = document.getElementById('akis');
    this.form = document.getElementById('sor');
    this.girdi = document.getElementById('soru');
    this.oneri = document.getElementById('oneriler');
    this.beden = new Beden(this.el.querySelector('canvas'));
    this.hafiza = oku();
    this.hafiza.ziyaret = (this.hafiza.ziyaret ?? 0) + 1;
    this.kaydet();
    this.zihin = new Zihin({ hafiza: this.hafiza });
    this.eylem = eylem;
    this.baglam = baglam;
    this.sakin = sakin;
    this.yer = { x: 0, y: 0, s: 1, vx: 0, vy: 0 };
    this.hedef = { x: 0, y: 0, s: 1 };
    this.kip = 'cumlede';
    this.dunya = -1;
    this.soylenen = new Set();
    this.basis = 0;
    this.acik = false;
    this.bagla();
  }

  kaydet() {
    try {
      localStorage.setItem(ANAHTAR, JSON.stringify(this.hafiza));
    } catch {
      /* gizli pencere olabilir */
    }
  }

  bagla() {
    this.el.addEventListener('click', () => this.dokun());
    document.getElementById('sohbet-kapat').addEventListener('click', () => this.kapat());
    this.form.addEventListener('submit', (e) => {
      e.preventDefault();
      const s = this.girdi.value;
      this.girdi.value = '';
      this.konus(s);
    });
    this.panel.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        this.kapat();
        this.el.focus();
      }
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.gitti = Date.now();
      } else if (this.gitti && Date.now() - this.gitti > 15000 && this.kip === 'kose') {
        this.soyle('Döndün. Ben de cümleyi kapatıyordum.', 'gulen');
      }
    });
    document.addEventListener('copy', () => this.soyle('Kopyalıyorsan sonuna beni de koy.', 'virgul'));
  }

  // Cümleden kaçış
  kac() {
    if (this.kip !== 'cumlede') return;
    this.kip = 'kose';
    this.el.classList.add('serbest');
    this.el.tabIndex = 0;
    this.yer.vy = -1500;
    this.yer.vx = 260;
    this.beden.sekil('unlem', 1300);
    this.eylem({ tur: 'kacti' });
    const z = this.hafiza.ziyaret;

    setTimeout(
      () => {
        if (this.dunya !== -1) return;
        this.soyle(
          z > 1
            ? `Yine mi sen${this.hafiza.ad ? `, ${this.hafiza.ad}` : ''}? O cümle hâlâ yalan. Kaydır.`
            : 'O cümle yalan. Bıraktığım delikten aşağı kaydır.',
          'asagi',
          9000,
        );
      },
      this.sakin ? 200 : 1000,
    );
  }

  dokun() {
    if (this.kip === 'cumlede') return this.kac();
    this.basis++;
    clearTimeout(this.basZam);
    this.basZam = setTimeout(() => {
      this.basis = 0;
    }, 1400);
    if (this.basis >= 5) {
      this.basis = 0;
      this.kapat();
      this.soyle('TAMAM. Tamam. Anladım.', 'unlem', 3500);
      return this.eylem({ tur: 'sars' });
    }
    if (this.acik) {
      this.kapat();
    } else {
      this.ac();
    }
  }

  ac() {
    this.acik = true;
    this.sus();
    this.panel.hidden = false;
    requestAnimationFrame(() => this.panel.classList.add('acik'));
    this.el.setAttribute('aria-expanded', 'true');
    if (!this.akis.children.length) {
      this.satir('nokta', this.hafiza.ad ? `Buyur ${this.hafiza.ad}.` : 'Buyur. Kısa tut, uzatmayı sevmem.');
      this.oneriKur(this.zihin.oneriler(this.baglam()));
    }
    if (window.matchMedia('(hover: hover)').matches) {
      this.girdi.focus({ preventScroll: true });
    }
  }

  kapat() {
    if (!this.acik) return;
    this.acik = false;
    this.panel.classList.remove('acik');
    this.el.setAttribute('aria-expanded', 'false');
    setTimeout(() => {
      if (!this.acik) {
        this.panel.hidden = true;
      }
    }, 220);
  }

  satir(kim, metin) {
    const p = document.createElement('p');
    p.className = kim;
    p.textContent = metin;
    this.akis.append(p);
    while (this.akis.children.length > 14) {
      this.akis.firstChild.remove();
    }
    this.akis.scrollTop = this.akis.scrollHeight;
    return p;
  }

  oneriKur(l) {
    this.oneri.replaceChildren(
      ...l.map((s) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = s;
        b.addEventListener('click', () => this.konus(s));
        return b;
      }),
    );
  }

  async konus(s) {
    if (s.trim()) {
      this.satir('sen', s.trim());
    }
    this.beden.sekil('uc');
    const no = (this.no = (this.no ?? 0) + 1);
    const y = this.zihin.yanitla(s, this.baglam());
    await new Promise((r) => setTimeout(r, this.sakin ? 120 : 420 + Math.min(500, y.metin.length * 4)));
    if (no !== this.no) return;
    this.beden.sekil(y.sekil, 5200);
    const p = this.satir('nokta', '');
    p.setAttribute('aria-label', y.metin);
    this.oneriKur(y.oneriler);

    if (this.sakin) {
      p.textContent = y.metin;
    } else {
      const adim = Math.max(1, Math.round(y.metin.length / 70));
      for (let i = adim; i < y.metin.length + adim; i += adim) {
        if (no !== this.no) {
          p.textContent = y.metin;
          return;
        }
        p.textContent = y.metin.slice(0, i);
        this.akis.scrollTop = this.akis.scrollHeight;
        await new Promise((r) => setTimeout(r, 16));
      }
    }

    if (y.eylem) {
      this.uygula(y.eylem);
    }
  }

  uygula(e) {
    if (e.tur === 'hatirla') return this.kaydet();
    if (e.tur === 'kapat') return setTimeout(() => this.kapat(), 700);
    if (e.tur === 'zipla') {
      this.yer.vy = -1100;
      return undefined;
    }
    return this.eylem(e);
  }

  // Kendiliğinden söylenen tek satır
  soyle(metin, sekil = 'nokta', sure = 5200) {
    this.beden.sekil(sekil, sure);
    if (this.acik || this.kip === 'cumlede') return;
    this.balon.textContent = window.matchMedia('(hover: none)').matches
      ? metin.replace('Farenle', 'Parmağınla')
      : metin;
    this.balon.classList.add('acik');
    clearTimeout(this.balZam);
    this.balZam = setTimeout(() => this.sus(), sure);
  }

  sus() {
    this.balon.classList.remove('acik');
  }

  dunyaDegisti(i) {
    this.dunya = i;
    this.beden.madde = i >= 0 && i < DUNYALAR.length ? DUNYALAR[i].id : 'sayfa';
    if (this.acik) {
      this.oneriKur(this.zihin.oneriler(this.baglam()));
    }

    if (i >= 0 && i < DUNYALAR.length && !this.soylenen.has(i)) {
      this.soylenen.add(i);
      this.sus();
      clearTimeout(this.girZam);
      this.girZam = setTimeout(() => {
        if (this.dunya === i) {
          this.soyle(...GIRIS_SOZU[i]);
        }
      }, 1600);
    } else {
      this.sus();
    }
  }

  // hedef: ekran pikseli ve ölçek. Yay fiziğiyle oraya gider.
  guncelle(t, dt, h) {
    const d = Math.min(dt, 0.033);
    const y = this.yer;

    if (this.kip === 'cumlede' || h.yapis || this.sakin) {
      y.x = h.x;
      y.y = h.y;
      y.s = h.s;
      y.vx = y.vy = 0;
    } else {
      y.vx += ((h.x - y.x) * 62 - y.vx * 10.5) * d;
      y.vy += ((h.y - y.y) * 62 - y.vy * 10.5) * d;
      y.x += y.vx * d;
      y.y += y.vy * d;
      y.s += (h.s - y.s) * (1 - Math.exp(-d * 7));
    }

    const hiz = Math.min(0.28, Math.hypot(y.vx, y.vy) / 5200);
    const a = Math.atan2(y.vy, y.vx);
    this.el.style.transform = `translate(${y.x}px,${y.y}px) translate(-50%,-50%) rotate(${a}rad) scale(${y.s * (1 + hiz)},${y.s * (1 - hiz)}) rotate(${-a}rad)`;
    this.el.style.opacity = h.o ?? 1;
    this.beden.guncelle(t, dt);
  }
}
