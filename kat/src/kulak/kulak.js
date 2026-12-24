// Kulak: sayfanın kıvrık köşesi. Göz kırpar, laf atar, kaldığın yeri tutar
import { DUNYALAR } from '../rota.js';
import { LAF, cevap } from './beyin.js';

const $ = (s) => document.querySelector(s);
const KEY = 'kat-kulak';

export class Kulak {
  constructor({ git, hisir }) {
    this.git = git;
    this.hisir = hisir;
    this.dug = $('#kulak');
    this.panel = $('#sohbet');
    this.balon = $('#balon');
    this.log = $('#yazilar');
    this.bebek = [...document.querySelectorAll('.bebek')];
    this.soylenen = new Set();
    this.dug.addEventListener('click', () => this.ac(this.panel.hidden));
    $('#kapat').addEventListener('click', () => this.ac(false));
    addEventListener('keydown', (e) => e.key === 'Escape' && !this.panel.hidden && this.ac(false));
    $('#sor').addEventListener('submit', (e) => {
      e.preventDefault();
      const k = $('#soru');
      this.sor(k.value);
      k.value = '';
    });
    for (const o of ['42 kat ne eder?', 'Eyfel kaç kat?', 'Neden 7?', 'Beni Ay’a götür']) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = o;
      b.addEventListener('click', () => this.sor(o));
      $('#oneri').append(b);
    }
    this.kirp();
    try {
      this.kalan = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    } catch {
      this.kalan = null;
    }
  }

  // Geçen sefer yarıda bıraktıysan oraya dönmeyi teklif eder
  hatirla() {
    const d = this.kalan && DUNYALAR[this.kalan.i];
    if (!d || this.kalan.i < 1 || this.kalan.i > 7) {
      return;
    }
    this.soyle(`Geçen sefer “${d.ad}” sayfasında kalmıştın. Köşesini tuttum, bana dokun.`, 9000);
    this.donus = this.kalan.i;
  }

  kaydet(i) {
    try {
      localStorage.setItem(KEY, JSON.stringify({ i }));
    } catch {
      // Gizli pencerede kayıt olmayabilir
    }
  }

  ac(acik) {
    this.panel.hidden = !acik;
    this.dug.setAttribute('aria-expanded', acik);
    this.balon.classList.remove('acik');
    this.hisir();
    if (!acik) {
      this.dug.focus({ preventScroll: true });
      return;
    }
    if (!this.log.childElementCount) {
      this.yaz('Köşeyi açtın. Bir yükseklik ya da uzaklık söyle, kaç kat ettiğini söyleyeyim.');
    }
    if (this.donus) {
      const i = this.donus;
      this.donus = 0;
      this.yaz(`“${DUNYALAR[i].ad}” sayfasını tutuyordum, seni oraya bıraktım.`);
      this.git(i);
    }
    if (matchMedia('(hover: hover)').matches) {
      $('#soru').focus({ preventScroll: true });
    }
  }

  yaz(m, ben) {
    const p = document.createElement('p');
    p.textContent = m;
    p.className = ben ? 'ben' : '';
    this.log.append(p);
    this.log.scrollTop = this.log.scrollHeight;
  }

  sor(soru) {
    this.yaz(soru || '…', true);
    const c = cevap(soru);
    setTimeout(() => {
      this.yaz(c.yazi);
      this.hisir();
      if (c.git !== undefined) {
        this.git(c.git);
      }
    }, 420);
  }

  soyle(m, sure = 5200) {
    if (!this.panel.hidden) {
      return;
    }
    clearTimeout(this.sus);
    this.balon.textContent = m;
    this.balon.classList.add('acik');
    this.sus = setTimeout(() => this.balon.classList.remove('acik'), sure);
  }

  girdi(i) {
    if (i > 0) {
      this.kaydet(i);
    }
    if (LAF[i] && !this.soylenen.has(i)) {
      this.soylenen.add(i);
      this.soyle(LAF[i]);
    }
  }

  kirp() {
    this.dug.classList.add('kirp');
    setTimeout(() => this.dug.classList.remove('kirp'), 130);
    setTimeout(() => this.kirp(), 2200 + Math.random() * 4200);
  }

  bak(x, y) {
    const a = Math.atan2(y - innerHeight + 60, x - innerWidth + 60);
    for (const b of this.bebek) {
      b.setAttribute('cx', (Math.cos(a) * 3.4).toFixed(1));
      b.setAttribute('cy', (Math.sin(a) * 4.6).toFixed(1));
    }
  }
}
