// Ölçek için: 1,72 m boyunda gezginler ve bir lama
import { Yapi, S, kis, sin } from './ortak.mjs';

const adam = (o) => (x, y, z) => {
  const p = [x, y, z];
  const ax = Math.abs(x);
  let d = S.kapsul(...p, [0, 1.02, 0], [0, 1.32, 0.0], 0.155, 0.175);
  d = S.kat(d, S.kapsul(ax, y, z, [0.06, 1.41, 0], [0.17, 1.38, 0], 0.075, 0.075), 0.08);
  d = S.kat(d, S.kapsul(...p, [0, 1.45, 0], [0, 1.55, 0.01], 0.055), 0.03);
  d = S.kat(d, S.elips(...p, [0, 1.625, 0.015], [0.082, 0.115, 0.1]), 0.02);
  if (o.sac) {
    d = S.kat(d, S.elips(...p, [0, 1.62, -0.035], [0.098, 0.13 + (o.sac - 1) * 0.06, 0.09]), 0.02);
  }
  if (o.sapka) {
    d = Math.min(
      d,
      S.elips(...p, [0, 1.7, 0], [0.21, 0.022, 0.21]),
      S.elips(...p, [0, 1.73, 0], [0.105, 0.07, 0.11]),
    );
  }

  for (const s of [-1, 1]) {
    const a = o.adim * s;
    d = S.kat(d, S.kapsul(...p, [s * 0.09, 0.95, 0], [s * 0.1, 0.5, a * 0.5], 0.098, 0.068), 0.05);
    d = S.kat(d, S.kapsul(...p, [s * 0.1, 0.5, a * 0.5], [s * 0.1, 0.09, a], 0.066, 0.045), 0.03);
    d = S.kat(
      d,
      S.kapsul(...p, [s * 0.1, 0.045, a - 0.03], [s * 0.115, 0.035, a + 0.15], 0.045, 0.038),
      0.03,
    );
    const e = o.kol?.[s < 0 ? 0 : 1] ?? [s * 0.27, 0.92, -a * 0.35 + 0.04];
    const m = [(s * 0.21 + e[0]) / 2 + s * 0.05, (1.38 + e[1]) / 2 - 0.02, e[2] / 2 - 0.05];
    d = S.kat(d, S.kapsul(...p, [s * 0.205, 1.375, 0], m, 0.055, 0.042), 0.03);
    d = S.kat(d, S.kapsul(...p, m, e, 0.042, 0.032), 0.02);
    d = S.kat(d, S.top(...p, e, 0.042), 0.02);
  }

  if (o.canta) {
    d = S.kat(d, S.kutu(...p, [0, 1.2, -0.21], [0.13, 0.19, 0.08], 0.05), 0.02);
  }
  if (o.etek) {
    d = S.kat(d, S.kapsul(...p, [0, 0.98, 0], [0, 0.55, 0], 0.16, 0.235), 0.06);
  }
  return d;
};

const renk = (P) => [0.5, 0.5, 0.5, 0.5];

export function kur() {
  const Y = new Yapi('insan', 1);

  [
    { adim: 0.05, sac: 1, canta: 1 },
    { adim: 0.24, sapka: 1 },
    {
      adim: 0.03,
      sac: 2,
      kol: [
        [-0.1, 1.52, 0.24],
        [0.1, 1.52, 0.24],
      ],
    },
    { adim: 0.17, sac: 2, etek: 1 },
  ].forEach((o, i) => {
    Y.grup = 'k' + i;
    Y.heykel('insan', adam(o), [-0.45, -0.03, -0.45], [0.45, 1.88, 0.45], 0.027, { col: renk });
  });

  Y.grup = 'lama';

  Y.heykel(
    'lama',
    (x, y, z) => {
      const p = [x, y, z];
      let d = S.elips(...p, [0, 0.98, 0], [0.24, 0.27, 0.52]);
      d = S.kat(d, S.kapsul(...p, [0, 1.12, 0.38], [0, 1.6, 0.56], 0.15, 0.095), 0.12);
      d = S.kat(d, S.elips(...p, [0, 1.7, 0.66], [0.085, 0.085, 0.17]), 0.05);
      for (const s of [-1, 1]) {
        d = S.kat(d, S.kapsul(...p, [s * 0.05, 1.76, 0.56], [s * 0.06, 1.9, 0.55], 0.024, 0.014), 0.02);
        for (const q of [-0.34, 0.32]) {
          d = S.kat(d, S.kapsul(...p, [s * 0.13, 0.85, q], [s * 0.13, 0.03, q + 0.02], 0.085, 0.036), 0.06);
        }
      }
      d = S.kat(d, S.kapsul(...p, [0, 1.1, -0.48], [0, 0.92, -0.6], 0.06, 0.05), 0.04);
      return d + sin(x * 60) * sin(y * 50) * sin(z * 55) * 0.004;
    },
    [-0.4, -0.03, -0.8],
    [0.4, 2.0, 0.95],
    0.03,
  );

  void kis;
  return { Y, h: null };
}
