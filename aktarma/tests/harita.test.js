import test from 'node:test';
import assert from 'node:assert/strict';
import * as H from '../src/harita.js';

const u = (a, b) => Math.hypot(...a.map((q, i) => q - b[i]));

test('şehir: duraklar karada, vapur suda', () => {
  H.HATLAR.forEach((h, i) => {
    if (h.su) {
      for (let s = h.s0; s <= h.s1; s += 4) {
        const p = H.YOL[i].yer(s);
        assert.ok(H.kiyi(p[0], p[2]) < -4, `vapur karaya çıktı ${p.map(Math.round)}`);
      }
    } else {
      for (const d of [h.bin, h.in]) {
        assert.ok(H.kiyi(...d) > 0, `${h.ad} durağı suda`);
      }
    }
  });
});

test('hatlar: gerçekte olduğu gibi köprüden, tünelden geçer', () => {
  const tur = (i) =>
    new Set(
      H.YOL[i].tur.slice(Math.round(H.HATLAR[i].s0 / H.YOL[i].d), Math.round(H.HATLAR[i].s1 / H.YOL[i].d)),
    );

  assert.ok(tur(1).has('kopru') && !tur(1).has('tunel'));
  assert.ok(tur(2).has('tunel'));
  assert.ok(tur(3).has('kopru') && tur(3).has('tunel'));
  assert.ok(tur(5).has('tunel'));
  assert.ok(tur(6).has('kopru'));

  let deniz = 0;
  for (let s = H.HATLAR[2].s0; s < H.HATLAR[2].s1; s += 2) {
    const p = H.YOL[2].yer(s);
    if (H.kiyi(p[0], p[2]) < 0) {
      deniz++;
      assert.ok(p[1] < H.hamYuk(p[0], p[2]) - 6, 'tüp deniz tabanının altında');
    }
  }
  assert.ok(deniz > 30);
});

test('yolculuk: yolcu ve kamera hiçbir yerde sıçramaz', () => {
  let a = H.yolcu(0);
  let g = H.goz(0);
  const ad = 0.005;

  for (let q = ad; q <= H.TOPLAM; q += ad) {
    const b = H.yolcu(q);
    const k = H.goz(q);
    assert.ok(
      u([a.x, a.y, a.z], [b.x, b.y, b.z]) < 3.2,
      `yolcu ${q.toFixed(2)}: ${u([a.x, a.y, a.z], [b.x, b.y, b.z]).toFixed(1)}`,
    );
    assert.ok(u(g, k) < 12, `kamera ${q.toFixed(2)}: ${u(g, k).toFixed(1)}`);
    a = b;
    g = k;
  }
});

test('yolculuk başladığı durakta biter, her araca bir kez binilir', () => {
  const b = H.yolcu(0);
  const s = H.yolcu(H.TOPLAM);
  assert.deepEqual([b.x, b.y, b.z], [s.x, s.y, s.z]);

  const sira = [];
  for (let q = 0; q < H.TOPLAM; q += 0.02) {
    const { arac } = H.yolcu(q);
    if (arac >= 0 && sira.at(-1) !== arac) {
      sira.push(arac);
    }
  }
  assert.deepEqual(
    sira,
    H.HATLAR.map((_, i) => i),
  );
});

test('kamera, kesit açık değilken toprağın altında kalmaz', () => {
  for (let q = 0; q < H.YOLSONU; q += 0.03) {
    const [x, y, z] = H.goz(q);
    const d = Math.min(...H.kesitAc(q));
    if (d < 60) continue;
    assert.ok(
      y > Math.max(0, H.yuk(x, z)) + 0.8,
      `u=${q.toFixed(2)} ${JSON.stringify(H.konum(q))} göz ${y.toFixed(1)} zemin ${H.yuk(x, z).toFixed(1)}`,
    );
  }
});

test('anıtlar karada (Kız Kulesi hariç)', async () => {
  const { readFileSync } = await import('node:fs');
  const t = readFileSync(new URL('../src/sehir/yapi.js', import.meta.url), 'utf8');
  const l = [...t.matchAll(/(?:\}\)|K\(\)[^;]*?|k), (-?\d{2,}), (-?\d{2,})(?:, \{[^}]*\})?\)/g)].map((m) => [
    +m[1],
    +m[2],
  ]);
  assert.ok(l.length > 10);
  for (const [x, z] of l) {
    if (x !== 51) {
      assert.ok(H.kiyi(x, z) > 3, `${x},${z} suda`);
    }
  }
});
