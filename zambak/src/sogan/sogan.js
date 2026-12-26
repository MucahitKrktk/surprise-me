// Soğan: köşeden bakan huysuz bir zambak soğanı. Diktiysen gerçek günlerle büyür
import { evre } from '../hesap.js';
import { LAF, bahceYaz, cevap } from './beyin.js';

const $ = (s) => document.querySelector(s);
const KEY = 'zambak-soganim';

export class Sogan {
  constructor({ git, ses }) {
    this.git = git;
    this.ses = ses;
    this.dug = $('#sogan');
    this.panel = $('#sohbet');
    this.balon = $('#balon');
    this.log = $('#yazilar');
    this.bebek = [...this.dug.querySelectorAll('.bebek')];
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
    for (const o of ['Lale zambak mı?', 'Ne zaman dikilir?', 'Yenir misin?', 'Geceye götür']) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = o;
      b.addEventListener('click', () => this.sor(o));
      $('#oneri').append(b);
    }
    $('#dik').addEventListener('click', () => this.dik());
    try {
      this.dikim = +localStorage.getItem(KEY) || 0;
    } catch {
      this.dikim = 0;
    }
    this.bahce();
    this.kirp();
  }

  dik() {
    this.dikim = Date.now();
    try {
      localStorage.setItem(KEY, this.dikim);
    } catch {
      // Gizli pencerede kayıt olmayabilir
    }
    this.ses('kok');
    this.bahce();
    this.soyle('Beni diktin. Arada uğra, günden güne büyürüm.', 7000);
  }

  bahce() {
    const e = this.dikim ? evre(this.dikim, Date.now()) : null;
    this.dug.dataset.evre = e?.ad ?? 'yok';
    this.dug.style.setProperty('--boy', (e?.boy ?? 0).toFixed(2));
    $('#bahce').textContent = e ? bahceYaz(e) : '';
    $('#dik').hidden = Boolean(e) && e.ad !== 'uyku';
    return e;
  }

  // Geri geldiysen diktiğin soğan karşılar
  hatirla() {
    const e = this.bahce();
    if (e && e.gun > 0) {
      this.soyle(e.ad === 'çiçek' ? 'Bak, açtım. Diktiğin soğan bu.' : bahceYaz(e), 8000);
    }
  }

  ac(acik) {
    this.panel.hidden = !acik;
    this.dug.setAttribute('aria-expanded', acik);
    this.balon.classList.remove('acik');
    this.ses('kok');
    if (!acik) {
      this.dug.focus({ preventScroll: true });
      return;
    }
    if (!this.log.childElementCount) {
      this.yaz('Yemeklik değilim. Bir çiçek adı söyle, zambak mı değil mi söyleyeyim.');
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
      this.ses(c.evet ? 'can' : 'kok', 6);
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
    const a = Math.atan2(y - innerHeight + 60, x - innerWidth + 70);
    for (const b of this.bebek) {
      b.setAttribute('cx', (Math.cos(a) * 4.4).toFixed(1));
      b.setAttribute('cy', (Math.sin(a) * 5.4).toFixed(1));
    }
  }
}
