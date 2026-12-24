// Pencereler birbirini nasıl görür? Dikdörtgenler ekran koordinatında: [x, y, en, boy]
export const ARA = 70; // bu kadar yakınsa bitişik say (kenarlık ve başlık payı)
const kesis = (a0, a1, b0, b1) => [Math.max(a0, b0), Math.min(a1, b1)];

// ben → o: { tur: 'sag' | 'sol' | 'ic' | null, y: [y0, y1] ekranda, x: [x0, x1] }
export function bag(a, b) {
  const [ax, ay, aw, ah] = a;
  const [bx, by, bw, bh] = b;
  const y = kesis(ay, ay + ah, by, by + bh);
  const x = kesis(ax, ax + aw, bx, bx + bw);
  if (y[1] - y[0] < 30) return null;
  const sagda = bx + bw > ax + aw + 40;
  const solda = bx < ax - 40;
  if (sagda && !solda && bx > ax + 40 && bx <= ax + aw + ARA) return { tur: 'sag', y, x };
  if (solda && !sagda && bx + bw < ax + aw - 40 && bx + bw >= ax - ARA) return { tur: 'sol', y, x };
  if (!sagda && !solda && x[1] - x[0] > 60 && bw * bh < aw * ah) return { tur: 'ic', y, x };
  return null;
}

// Ekrandan düşen damla hangi pencereye girer? En yakın alttaki; hiçbiri değilse yere.
export function kiminUstune(gx, gy, liste) {
  let en = null;
  let uz = Infinity;
  for (const o of liste) {
    const [x, y, w, h] = o.r;
    if (gx < x || gx > x + w || gy > y + h) continue;
    const d = Math.max(0, y - gy);
    if (d < uz) {
      uz = d;
      en = o;
    }
  }
  return en;
}

export const icerikYeri = (w) => [
  w.screenX + (w.outerWidth - w.innerWidth) / 2,
  w.screenY + (w.outerHeight - w.innerHeight),
  w.innerWidth,
  w.innerHeight,
];

export class Komsular {
  constructor(id, al) {
    this.id = id;
    this.liste = new Map();
    this.k = new BroadcastChannel('su-dolu');

    this.k.onmessage = ({ data: m }) => {
      if (m.id === this.id || (m.kime && m.kime !== this.id)) return;
      if (m.t === 'ben') {
        m.son = performance.now();
        this.liste.set(m.id, m);
      } else if (m.t === 'gitti') {
        this.liste.delete(m.id);
      }
      al(m);
    };
  }

  yolla(t, o = {}) {
    this.k.postMessage({ t, id: this.id, ...o });
  }

  // Görünürken susan pencere kapanmıştır; gizli sekmeler zaten seyrek konuşur
  ayikla() {
    const s = performance.now();
    for (const [k, o] of this.liste) {
      if (!o.gizli && s - o.son > 3500) {
        this.liste.delete(k);
      }
    }
  }

  get gorunen() {
    return [...this.liste.values()].filter((o) => !o.gizli);
  }
}
