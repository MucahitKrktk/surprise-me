// Retinal, görmeyi başlatan molekül. Zincir düzlemde zikzak; C11=C12 bağı çevresinde yarısı döner.
const ACI = Math.PI / 3;
const BAG = 1.42;

export function retinal() {
  const A = [];
  const B = [];
  const ekle = (e, x, y, z = 0, g = 0) => A.push({ e, k: [x, y, z], g }) - 1;
  const bag = (a, b, cift = 0) => B.push([a, b, cift]);

  // Halka: C1..C6, zincir C6'dan başlar
  const hal = [];
  for (let i = 0; i < 6; i++) {
    const a = -ACI / 2 + i * ACI;
    hal.push(ekle('C', Math.cos(a) * BAG, Math.sin(a) * BAG, i === 3 ? 0.35 : i === 4 ? -0.35 : 0));
  }
  // hal[0]: C5 (cift), hal[1]: C6
  for (let i = 0; i < 6; i++) {
    bag(hal[i], hal[(i + 1) % 6], i === 0);
  }
  const [x0, y0] = A[hal[1]].k;
  const zin = [hal[1]];
  let x = x0;
  let y = y0;
  for (let i = 0; i < 9; i++) {
    const a = i % 2 ? -ACI / 2 : ACI / 2;
    x += Math.cos(a) * BAG;
    y += Math.sin(a) * BAG;
    const n = ekle('C', x, y, 0, i >= 5 ? 1 : 0);
    bag(zin.at(-1), n, i % 2);
    zin.push(n);
  }
  // zin: C6 C7 C8 C9 C10 C11 C12 C13 C14 C15
  const o = ekle('O', x + Math.cos(ACI / 2) * BAG * 0.9, y - Math.sin(ACI / 2) * BAG * 0.9, 0, 1);
  bag(zin.at(-1), o, 1);

  const dis = (i, e, L, ucuncu = 0) => {
    const m = A[i].k;
    const ks = B.filter((b) => b[0] === i || b[1] === i).map((b) => A[b[0] === i ? b[1] : b[0]].k);
    let v = [0, 0, 0];
    for (const k of ks) {
      v = v.map((q, j) => q + m[j] - k[j]);
    }
    const n = Math.hypot(...v);
    v = v.map((q) => q / n);
    v[2] += ucuncu;
    const w = Math.hypot(...v);
    const j = ekle(e, m[0] + (v[0] / w) * L, m[1] + (v[1] / w) * L, m[2] + (v[2] / w) * L, A[i].g);
    bag(i, j);
    return j;
  };

  const metil = (i, z = 0) => {
    const c = dis(i, 'C', 1.5, z);
    const m = A[c].k;
    const q = A[i].k;
    const d = m.map((k, j) => (k - q[j]) / 1.5);
    const t = Math.abs(d[2]) < 0.8 ? [0, 0, 1] : [1, 0, 0];
    const cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    let u = cr(d, t);
    const L = Math.hypot(...u);
    u = u.map((k) => k / L);
    const w = cr(d, u);

    for (let j = 0; j < 3; j++) {
      const a = (j * 2 * Math.PI) / 3;
      bag(
        c,
        ekle(
          'H',
          ...m.map((k, n) => k + d[n] * 0.36 + (u[n] * Math.cos(a) + w[n] * Math.sin(a)) * 0.98),
          A[i].g,
        ),
      );
    }
  };

  metil(hal[0]);
  metil(hal[2], 1.1);
  metil(hal[2], -1.1);

  for (const h of [3, 4, 5]) {
    dis(hal[h], 'H', 1.05, 1);
    dis(hal[h], 'H', 1.05, -1);
  }
  metil(zin[3]);
  metil(zin[7]);
  for (const i of [1, 2, 4, 5, 6, 8, 9]) {
    dis(zin[i], 'H', 1.05);
  }
  const ort = [0, 1, 2].map((j) => A.reduce((s, a) => s + a.k[j], 0) / A.length);
  for (const a of A) {
    a.k = a.k.map((q, j) => q - ort[j]);
  }
  return { atom: A, bag: B, eksen: [zin[5], zin[6]] };
}

// θ=0 düz (trans), θ=π bükük (cis)
export function bukul(m, teta) {
  const a = m.atom[m.eksen[0]].k;
  const b = m.atom[m.eksen[1]].k;
  const d = b.map((q, i) => q - a[i]);
  const L = Math.hypot(...d);
  const [x, y, z] = d.map((q) => q / L);
  const c = Math.cos(teta);
  const s = Math.sin(teta);
  const o = 1 - c;

  return m.atom.map((t) => {
    if (!t.g) return t.k;
    const p = t.k.map((q, i) => q - a[i]);
    return [
      p[0] * (o * x * x + c) + p[1] * (o * x * y - z * s) + p[2] * (o * x * z + y * s) + a[0],
      p[0] * (o * x * y + z * s) + p[1] * (o * y * y + c) + p[2] * (o * y * z - x * s) + a[1],
      p[0] * (o * x * z - y * s) + p[1] * (o * y * z + x * s) + p[2] * (o * z * z + c) + a[2],
    ];
  });
}
