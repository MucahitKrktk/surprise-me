// Kâğıdın katlanma geometrisi. Aynı hesap hem burada (test ve yer bulma) hem ekran kartında yapılır.
import { kis } from './olcu.js';

// En×boy bir yaprağı n kez katlama planı. Her katta uzun kenar ikiye bölünür.
// hedef: son katta en üste, sırtı yukarı bakacak şekilde gelmesi istenen nokta.
export function katPlani(en, boy, n, hedef = [0, 0]) {
  const s = [
    [-en / 2, en / 2],
    [-boy / 2, boy / 2],
  ];
  const plan = [];
  for (let i = 0; i < n; i++) {
    const e = s[0][1] - s[0][0] >= s[1][1] - s[1][0] ? 0 : 1;
    const orta = (s[e][0] + s[e][1]) / 2;
    const ustte = hedef[e] > orta; // hedef büyük tarafta mı
    const kalanBuyuk = i === n - 1 ? !ustte : ustte;
    plan.push({ eksen: e, yer: orta, yon: kalanBuyuk ? -1 : 1 });
    s[e] = kalanBuyuk ? [orta, s[e][1]] : [s[e][0], orta];
  }
  return { plan, paket: s };
}

// Bir noktayı kat kat götürür. acilar: her katın açısı (0 düz, π katlı).
// bant: kıvrımın harcadığı en fazla kâğıt. Gerçekte kalın yığın çok daha fazlasını ister,
// yedinci kattan sonra elle katlanamamasının sebebi de budur. Burada kâğıt itiraz etmez.
export function katla([x, y], plan, acilar, kalinlik, bant = 0.35) {
  const p = [x, y, kalinlik / 2];
  let h = kalinlik;
  plan.forEach(({ eksen, yer, yon }, i) => {
    const a = kis(acilar[i] ?? 0, 0, Math.PI);
    const d = (p[eksen] - yer) * yon;
    if (d > 0 && a > 1e-4) {
      const r = h - p[2];
      const yay = Math.min(r * a, bant);
      const f = (Math.min(d, yay) / yay) * a;
      const ek = Math.max(d - yay, 0);
      p[eksen] = yer + yon * (Math.sin(f) * r + Math.cos(a) * ek);
      p[2] = h - Math.cos(f) * r + Math.sin(a) * ek;
    }
    h *= 2;
  });
  return p;
}

export const KATLA = /* glsl */ `
  uniform vec4 uKat[8]; // eksen, yer, yön, açı
  uniform float uKal, uBant;
  vec3 katla(vec2 q) {
    vec3 p = vec3(q, uKal * .5);
    float h = uKal;
    for (int i = 0; i < 8; i++) {
      vec4 k = uKat[i];
      if (k.w > 1e-4) {
        float a = k.x < .5 ? p.x : p.y;
        float d = (a - k.y) * k.z;
        if (d > 0.) {
          float r = h - p.z;
          float yay = min(r * k.w, uBant);
          float f = min(d, yay) / yay * k.w;
          float ek = max(d - yay, 0.);
          float u = sin(f) * r + cos(k.w) * ek;
          p.z = h - cos(f) * r + sin(k.w) * ek;
          a = k.y + k.z * u;
          if (k.x < .5) p.x = a; else p.y = a;
        }
      }
      h *= 2.;
    }
    return p;
  }
`;
