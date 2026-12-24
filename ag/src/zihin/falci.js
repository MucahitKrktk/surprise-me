// Falcı: sağ mı sol mu? Claude Shannon'ın 1953'teki "zihin okuma makinesi"nin torunu.
// Her uzman geçmişte aynı desenin ardından ne yaptığına bakar; tutturan uzmanın sözü ağırlaşır.
export class Falci {
  constructor() {
    this.gecmis = [];
    this.sonuc = [];
    this.uzman = [];
    this.hazirla();
  }

  hazirla() {
    const g = this.gecmis;
    const son = this.sonuc;

    const say = (n, anahtar) => {
      if (g.length <= n) return 0;
      const a = anahtar(g.length);
      let t = 0;
      let w = 1;
      for (let i = g.length - 1; i >= n; i--, w *= 0.93) {
        if (anahtar(i) === a) {
          t += w * (g[i] ? 1 : -1);
        }
      }
      return Math.tanh(t * 0.9);
    };

    const s = (n) => (i) => g.slice(i - n, i).join('');
    // Tekrar/değiştir alışkanlığı ve "bildi mi" bilgisiyle birlikte
    const d = (n) => (i) => {
      const q = [];
      for (let k = i - n; k < i; k++) {
        q.push(k > 0 ? g[k] ^ g[k - 1] : 2, son[k] ? 1 : 0);
      }
      return q.join('');
    };

    const fark = (n) => {
      // sıradaki "değiştirir mi?" sorusunu yanıtlayıp yöne çevirir
      if (g.length <= n + 1) return 0;
      const a = d(n)(g.length);
      let t = 0;
      let w = 1;
      for (let i = g.length - 1; i > n; i--, w *= 0.93) {
        if (d(n)(i) === a) {
          t += w * (g[i] ^ g[i - 1] ? 1 : -1);
        }
      }
      return Math.tanh(t * 0.9) * (g.at(-1) ? -1 : 1);
    };

    this.oy = [
      say(0, () => ''),
      say(1, s(1)),
      say(2, s(2)),
      say(3, s(3)),
      say(4, s(4)),
      fark(1),
      fark(2),
      g.length ? (g.at(-1) ? -0.25 : 0.25) : 0,
    ];

    this.guc = this.uzman.length ? this.uzman : (this.uzman = this.oy.map(() => 1));
    const t = this.oy.reduce((a, o, i) => a + o * this.guc[i], 0);
    this.guven = Math.min(1, Math.abs(t) / 2.5);
    this.tahmin = t === 0 ? (Math.random() < 0.5 ? 0 : 1) : t > 0 ? 1 : 0;
  }

  // Seçim yapılmadan önce tahmin hazırdır; hile yok.
  oyna(secim) {
    const bildi = this.tahmin === secim;
    this.oy.forEach((o, i) => {
      this.uzman[i] *= Math.exp(0.55 * o * (secim ? 1 : -1));
    });
    const m = Math.max(...this.uzman);
    this.uzman = this.uzman.map((u) => Math.max(0.02, u / m) * 0.97 + 0.03);
    this.gecmis.push(secim);
    this.sonuc.push(bildi);
    this.hazirla();
    return bildi;
  }

  get oran() {
    return this.sonuc.length ? this.sonuc.filter(Boolean).length / this.sonuc.length : 0;
  }
}
