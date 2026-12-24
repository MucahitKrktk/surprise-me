// Her dünyanın kendi oyunu: mumlar, tamamlanan duvar, duman habercisi, sis, yılan gölgesi, dolunay, projektörler
import * as THREE from 'three';
import { malzeme } from './motor/malzeme.js';

const zar = (s) => () => {
  s = (Math.imul(s, 1664525) + 1013904223) | 0;
  return (s >>> 0) / 4294967296;
};

// acik: istenen durum, gec: 0..1 geçiş
const kur = (d, o) => ({
  acik: false,
  gec: 0,
  sure: 2.6,
  ...o,

  cevir(v = !this.acik) {
    this.acik = v;
    this.degis?.(v);
    return v;
  },

  kare(dt) {
    this.gec +=
      Math.sign((this.acik ? 1 : 0) - this.gec) *
      Math.min(Math.abs((this.acik ? 1 : 0) - this.gec), dt / this.sure);
    this.is?.(this.gec, dt);
  },
});

export function olayKur(ad, d) {
  const r = zar(ad.length * 77 + 5);

  if (ad === 'petra') {
    const g = new THREE.CylinderGeometry(0.085, 0.075, 0.24, 10).translate(0, 0.12, 0);
    const n = g.attributes.position.count;
    g.setAttribute('uvm', new THREE.Float32BufferAttribute(new Float32Array(n * 2), 2));
    g.setAttribute('renk', new THREE.Float32BufferAttribute(new Float32Array(n * 4).fill(0.5), 4));
    const l = [];

    for (let i = 0; i < 230; i++) {
      const s = i % 2 ? 1 : -1;
      const t = r();

      if (i < 170) {
        l.push((r() - 0.5) * 21, 0.02, 5.5 + Math.pow(t, 0.8) * 14, 0.8 + r() * 0.4, r() * 6);
      } else {
        const k = d.ek.sik;
        const q = t * 6.9;
        const a = Math.floor(q);
        const f = q - a;
        l.push(
          k[a][0] + (k[a + 1][0] - k[a][0]) * f + s * 0.95,
          0.05,
          k[a][1] + (k[a + 1][1] - k[a][1]) * f,
          1,
          r() * 6,
        );
      }
    }

    const m = d.ornek(g, malzeme(d.u, 'mum', { d: { ORNEK: 1, DUZ: 1 } }), l, { golgesiz: true });
    m.visible = false;
    d.u.uFen.value.set(0, 2.2, 14.5, 26);

    return kur(d, {
      saat: 21.4,
      sure: 4,

      is(g2) {
        m.visible = g2 > 0.55;
        const k = THREE.MathUtils.smoothstep(g2, 0.6, 1);
        d.u.uFenR.value.set(
          1,
          0.52,
          0.19,
          k * 1.55 * (1 + 0.04 * Math.sin(d.u.uZ.value * 11) + 0.03 * Math.sin(d.u.uZ.value * 17.3)),
        );
      },
    });
  }

  if (ad === 'kolezyum') {
    const l = d.kumeler.filter((m) => m.userData.grup === 'tam');
    const kes = { value: new THREE.Vector4(0, -1, 0, -10) };
    for (const m of l) {
      m.visible = false;
      m.material.uniforms.uKes = kes;
    }

    return kur(d, {
      sure: 5,

      is(g) {
        const v = g > 0;
        if (v !== this.v) {
          this.v = v;
          for (const m of l) {
            m.visible = v;
          }
        }
        kes.value.w = -8 + 62 * g;
        if (g !== this.g0 && Math.floor(g * 12) !== Math.floor((this.g0 ?? 0) * 12)) {
          d.golgeEski = true;
        }
        if (g === 1 && this.g0 !== 1) {
          d.golgeEski = true;
        }
        this.g0 = g;
      },
    });
  }

  if (ad === 'cin') {
    const A = d.ek.A;
    const k = [...d.ek.kuleler]
      .sort((a, b) => Math.hypot(a[0] - A[0], a[2] - A[2]) - Math.hypot(b[0] - A[0], b[2] - A[2]))
      .slice(0, 13);

    const S = k.map((p) => {
      const l = [];

      for (let i = 0; i < 15; i++) {
        const t = i / 14;
        l.push(
          p[0] + 26 * t * t + (r() - 0.5) * 3 * t,
          p[1] + 2 + 62 * Math.pow(t, 0.8),
          p[2] - 14 * t * t,
          2.2 + 13 * t,
          0.95 * (1 - t * 0.72),
        );
      }

      const m = d.sisEkle(l, [0.55, 0.52, 0.49], { guc: 0, yay: 0.85 });
      m.visible = false;
      return m;
    });

    return kur(d, {
      sure: 9,
      sayi: 0,

      is(g) {
        let n = 0;
        S.forEach((m, i) => {
          const q = THREE.MathUtils.smoothstep(g, i * 0.075, i * 0.075 + 0.1);
          m.visible = q > 0;
          m.material.uniforms.uGuc.value = q * 1.5;
          if (q > 0.3) {
            n++;
          }
        });
        this.sayi = n;
      },
    });
  }

  if (ad === 'machu') {
    const l = [];
    for (let i = 0; i < 60; i++) {
      const a = r() * 6.28;
      const R = 480 + r() * 620;
      l.push(Math.cos(a) * R, -230 + r() * 150, -260 + Math.sin(a) * R, 130 + r() * 170, 0.62);
    }
    for (let i = 0; i < 12; i++) {
      l.push(-230 + r() * 480, 60 + r() * 190, -700 - r() * 200, 90 + r() * 90, 0.5);
    }
    d.sisEkle(l);
    const s0 = d.t.sis;
    return kur(d, {
      sure: 4.5,

      is(g) {
        const e = g * g * (3 - 2 * g);
        d.u.uSis.value = s0 * Math.pow(60, e);
        d.u.uGri.value = e * 0.85;
      },
    });
  }

  if (ad === 'chichen') return kur(d, { saat: 16.95, sure: 8 });
  if (ad === 'taj') {
    d.ay.set(0, 1, 0);
    return kur(d, { saat: 21.5, sure: 5 });
  }

  if (ad === 'rio') {
    const l = [];
    for (let i = 0; i < 18; i++) {
      const a = r() * 6.28;
      const R = 1500 + r() * 3200;
      l.push(Math.cos(a) * R, -430 + r() * 190, Math.sin(a) * R, 260 + r() * 380, 0.38);
    }
    d.sisEkle(l);
    d.u.uFen.value.set(5, 7, 34, 160);
    return kur(d, {
      sure: 1.6,
      is(g) {
        const k = Math.max(g, d.u.uGece.value * 0.8);
        d.u.uFenR.value.set(1, 0.95, 0.85, k * 90);
      },
    });
  }

  return kur(d, {});
}
