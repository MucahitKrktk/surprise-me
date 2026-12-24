"""Çizim tanıyan ağ: 20x20 piksel -> 96 -> 48 -> 10. Örnek çizimlerin hepsi kuralla üretilir.
Kullanım: python goz.py ../public/model [onizleme.png]"""

import sys, json, math, random, numpy as np, torch, torch.nn as nn, torch.nn.functional as F

B = 20
SINIF = ['ev', 'kalp', 'yıldız', 'balık', 'güneş', 'göz', 'ağaç', 'kedi', 'çiçek', 'gemi']
R = random.Random(3)
U = R.uniform
torch.manual_seed(3)
T = math.tau


def daire(x, y, rx, ry=None, a0=0.0, tur=1.0, n=18):
    ry = ry or rx
    return [
        (x + math.cos(a0 + T * tur * k / n) * rx, y + math.sin(a0 + T * tur * k / n) * ry)
        for k in range(n + 1)
    ]


def egri(p, q, c, n=9):
    return [
        (
            (1 - t) ** 2 * p[0] + 2 * t * (1 - t) * c[0] + t * t * q[0],
            (1 - t) ** 2 * p[1] + 2 * t * (1 - t) * c[1] + t * t * q[1],
        )
        for t in [k / n for k in range(n + 1)]
    ]


def kutu(x0, y0, x1, y1):
    return [(x0, y0), (x1, y0), (x1, y1), (x0, y1), (x0, y0)]


# y aşağı doğru
def ev():
    w, h, c, s = U(0.6, 1), U(0.5, 0.9), U(0.45, 0.85), U(0, 0.2)
    o = [kutu(-w, 0, w, h), [(-w - s, 0), (U(-0.1, 0.1), -c), (w + s, 0)]]
    if R.random() < 0.3:
        o = [[(-w, h), (-w, 0), (0, -c), (w, 0), (w, h), (-w, h)]] + (
            [[(-w, 0), (w, 0)]] if R.random() < 0.5 else []
        )
    if R.random() < 0.7:
        x = U(-0.35, 0.25) * w
        k = U(0.18, 0.3)
        o.append([(x, h), (x, h - U(0.3, 0.55)), (x + k, h - U(0.3, 0.55)), (x + k, h)])
    if R.random() < 0.5:
        for x in ([-0.55, 0.35] if R.random() < 0.5 else [0.35]):
            o.append(kutu(x * w, 0.15, x * w + 0.22, 0.37))
    if R.random() < 0.3:
        o.append([(w * 0.5, -c * 0.5), (w * 0.5, -c), (w * 0.75, -c), (w * 0.75, -c * 0.25)])
    return o


def kalp():
    g, d, t = U(0.85, 1.15), U(0.8, 1.2), U(0.1, 0.4)
    n = 14
    o = []
    for k in range(2 * n + 1):
        a = T * k / (2 * n)
        o.append(
            (
                g * 0.06 * 16 * math.sin(a) ** 3,
                -d
                * 0.06
                * (13 * math.cos(a) - 5 * math.cos(2 * a) - (1 + 3 * t) * math.cos(3 * a) - math.cos(4 * a)),
            )
        )
    if R.random() < 0.4:
        s = U(0.2, 0.5)
        return [egri((0, -s), (0, 1), (-1.9 * g, -1.3)), egri((0, -s), (0, 1), (1.9 * g, -1.3))]
    return [o]


def yildiz():
    a0 = -T / 4 + U(-0.1, 0.1)
    if R.random() < 0.6:
        return [[(math.cos(a0 + T * k * 2 / 5), math.sin(a0 + T * k * 2 / 5)) for k in range(6)]]
    r = U(0.36, 0.55)
    n = 5
    return [
        [
            (
                (1 if k % 2 == 0 else r) * math.cos(a0 + T * k / 10),
                (1 if k % 2 == 0 else r) * math.sin(a0 + T * k / 10),
            )
            for k in range(11)
        ]
    ]


def balik():
    w, h, k = U(0.6, 0.8), U(0.32, 0.55), U(0.25, 0.5)
    yon = R.choice([-1, 1])
    o = []
    if R.random() < 0.5:
        o = [daire(-0.2, 0, w, h), [(w - 0.25, 0), (w + 0.3, -k), (w + 0.3, k), (w - 0.25, 0)]]
    else:
        o = [
            egri((-1, 0), (0.9, k), (0, -2 * h)),
            egri((-1, 0), (0.9, -k), (0, 2 * h)),
            [(0.9, k), (0.9, -k)],
        ]
    if R.random() < 0.8:
        o.append(daire(-0.55, -0.08, U(0.04, 0.09), n=8))
    if R.random() < 0.4:
        o.append(egri((-0.3, -h * 0.7), (-0.3, h * 0.7), (-0.1, 0)))
    if R.random() < 0.3:
        o.append([(-0.1, -h), (0.1, -h - 0.25), (0.25, -h * 0.8)])
    return [[(x * yon, y) for x, y in c] for c in o]


def gunes():
    r = U(0.38, 0.6)
    n = R.randint(6, 13)
    a0 = U(0, T)
    b = U(0.08, 0.2)
    return [daire(0, 0, r)] + [
        [
            (math.cos(a0 + T * k / n) * (r + b), math.sin(a0 + T * k / n) * (r + b)),
            (math.cos(a0 + T * k / n), math.sin(a0 + T * k / n)),
        ]
        for k in range(n)
    ]


def goz():
    h = U(0.7, 1.25)
    r = U(0.22, 0.38)
    o = [egri((-1, 0), (1, 0), (0, -h)), egri((-1, 0), (1, 0), (0, h)), daire(0, 0, r)]
    if R.random() < 0.7:
        o.append(daire(0, 0, r * U(0.2, 0.5), n=8))
    if R.random() < 0.5:
        for k in range(R.randint(3, 6)):
            x = -0.7 + 1.4 * k / 5
            y = -h * 0.5 * (1 - x * x)
            o.append([(x, y), (x * 1.2, y - U(0.15, 0.3))])
    return o


def agac():
    s, h = U(0.08, 0.18), U(0.5, 0.9)
    t = R.random()
    o = [[(-s, h * 0.0 + 0.1), (-s, 1)], [(s, 0.1), (s, 1)]] + (
        [[(-s, 1), (s, 1)]] if R.random() < 0.5 else []
    )
    if t < 0.4:
        return o + [daire(0, -0.4, U(0.5, 0.8), U(0.45, 0.65))]
    if t < 0.7:
        n = R.randint(6, 9)
        return o + [
            [
                (
                    math.cos(T * k / 40) * 0.62 * (1 + 0.13 * abs(math.sin(n * T * k / 80))),
                    -0.4 + math.sin(T * k / 40) * 0.55 * (1 + 0.13 * abs(math.sin(n * T * k / 80))),
                )
                for k in range(41)
            ]
        ]
    w = U(0.5, 0.8)
    if R.random() < 0.5:
        return o + [[(-w, 0.1), (0, -1), (w, 0.1), (-w, 0.1)]]
    return o + [
        [(-w, 0.15), (0, -0.45), (w, 0.15), (-w, 0.15)],
        [(-w * 0.75, -0.3), (0, -1), (w * 0.75, -0.3), (-w * 0.75, -0.3)],
    ]


def kedi():
    w, h, k = U(0.65, 0.85), U(0.55, 0.75), U(0.35, 0.6)
    o = [daire(0, 0.1, w, h)] + [
        [(s * w * 0.95, -0.1), (s * w * 0.85, -h - k * 0.6), (s * w * 0.25, -h + 0.15)] for s in (-1, 1)
    ]
    if R.random() < 0.85:
        o += [daire(s * w * 0.4, 0, 0.06, n=8) for s in (-1, 1)]
    if R.random() < 0.85:
        for s in (-1, 1):
            for m in range(R.randint(2, 3)):
                o.append([(s * w * 0.35, 0.28 + 0.08 * m), (s * w * U(1.1, 1.35), 0.15 + 0.16 * m)])
    if R.random() < 0.6:
        o.append([(-0.07, 0.2), (0.07, 0.2), (0, 0.28), (-0.07, 0.2)])
    return o


def cicek():
    n = R.randint(5, 8)
    r = U(0.13, 0.22)
    a0 = U(0, T)
    q = 0.36
    o = [daire(0, -0.4, r)]
    if R.random() < 0.6:
        o += [
            daire(math.cos(a0 + T * k / n) * q, -0.4 + math.sin(a0 + T * k / n) * q, U(0.14, 0.2), n=10)
            for k in range(n)
        ]
    else:
        o += [
            [
                (
                    math.cos(a) * (r + 0.42 * abs(math.sin(n * (a - a0) / 2))),
                    -0.4 + math.sin(a) * (r + 0.42 * abs(math.sin(n * (a - a0) / 2))),
                )
                for a in [T * k / 60 for k in range(61)]
            ]
        ]
    o.append(egri((0, 0.1), (U(-0.1, 0.1), 1), (U(-0.2, 0.2), 0.5)))
    for s in (-1, 1):
        if R.random() < 0.6:
            o += [
                egri((0, 0.75), (s * 0.45, 0.45), (s * 0.1, 0.4)),
                egri((0, 0.75), (s * 0.45, 0.45), (s * 0.4, 0.75)),
            ]
    return o


def gemi():
    w = U(0.8, 1)
    a = U(0.2, 0.4)
    o = [[(-w, 0.4), (-w + a, 0.85), (w - a, 0.85), (w, 0.4), (-w, 0.4)]]
    t = R.random()
    if t < 0.65:
        o.append([(0, 0.4), (0, -1)])
        o.append([(0.06, -0.95), (U(0.5, 0.8), 0.2), (0.06, 0.2), (0.06, -0.95)])
        if R.random() < 0.6:
            o.append([(-0.06, -0.7), (-U(0.4, 0.65), 0.2), (-0.06, 0.2)])
    else:
        o += [kutu(-0.5, 0, 0.5, 0.4), kutu(-0.05, -0.5, 0.2, 0)]
        if R.random() < 0.5:
            o += [daire(x, 0.2, 0.07, n=8) for x in (-0.3, 0, 0.3)]
    return o


URET = [ev, kalp, yildiz, balik, gunes, goz, agac, kedi, cicek, gemi]

gx, gy = np.meshgrid(np.arange(B) + 0.5, np.arange(B) + 0.5)
G = np.stack([gx, gy], -1).reshape(-1, 1, 2)


def tarama(cizgiler, kal=0.95):
    """Çizimi ortalayıp 20x20'ye döker. src/zihin/goz.js içindeki tarama() ile aynı olmalı."""
    p = np.array([q for c in cizgiler for q in c])
    a, b = p.min(0), p.max(0)
    s = 16 / max((b - a).max(), 1e-6)
    m = (a + b) / 2
    s0 = np.array([c[k] for c in cizgiler for k in range(len(c) - 1)])
    s1 = np.array([c[k + 1] for c in cizgiler for k in range(len(c) - 1)])
    s0, s1 = (s0 - m) * s + B / 2, (s1 - m) * s + B / 2
    d = s1 - s0
    L = (d * d).sum(-1) + 1e-9
    t = np.clip(((G - s0) * d).sum(-1) / L, 0, 1)
    u = np.sqrt((((G - s0) - t[..., None] * d) ** 2).sum(-1)).min(1)
    return np.clip(kal + 0.5 - u, 0, 1).reshape(B, B).astype(np.float32)


def boz(cs):
    a = U(-0.22, 0.22)
    sx, sy = U(0.8, 1.2), U(0.8, 1.2)
    k = U(-0.18, 0.18)
    f = [(U(1, 5), U(0, T), U(0, 0.055)) for _ in range(4)]
    o = []
    for c in cs:
        kx, ky = U(-0.05, 0.05), U(-0.05, 0.05)
        q = []
        for j in range(len(c) - 1):
            for t in (0, 0.5):
                q.append((c[j][0] * (1 - t) + c[j + 1][0] * t, c[j][1] * (1 - t) + c[j + 1][1] * t))
        q.append(c[-1])
        e = []
        for x, y in q:
            x, y = x + sum(m * math.sin(w * y + p) for w, p, m in f[:2]) + kx + U(-0.012, 0.012), y + sum(
                m * math.sin(w * x + p) for w, p, m in f[2:]
            ) + ky + U(-0.012, 0.012)
            x, y = x * sx + y * k, y * sy
            e.append((x * math.cos(a) - y * math.sin(a), x * math.sin(a) + y * math.cos(a)))
        o.append(e)
    return o


def kume(n):
    X, Y = np.zeros((n, B * B), np.float32), np.zeros(n, np.int64)
    for i in range(n):
        k = i % 10
        X[i] = tarama(boz(URET[k]()), U(0.6, 1.35)).ravel()
        Y[i] = k
    return torch.tensor(X), torch.tensor(Y)


if __name__ == '__main__':
    X, Y = kume(60000)
    Xd, Yd = kume(3000)
    ag = nn.Sequential(
        nn.Linear(400, 96), nn.ReLU(), nn.Dropout(0.15), nn.Linear(96, 48), nn.ReLU(), nn.Linear(48, 10)
    )
    E = 24
    opt = torch.optim.AdamW(ag.parameters(), 2e-3, weight_decay=0.03)
    pl = torch.optim.lr_scheduler.OneCycleLR(opt, 4e-3, E * 234)
    for e in range(E):
        ag.train()
        s = torch.randperm(len(X))
        for j in range(234):
            q = s[j * 256 : (j + 1) * 256]
            x = X[q].view(-1, 1, B, B)
            x = torch.roll(x, (R.randint(-1, 1), R.randint(-1, 1)), (2, 3)).reshape(-1, 400)
            x = (x + torch.randn_like(x) * 0.05).clamp(0, 1)
            L = F.cross_entropy(ag(x), Y[q], label_smoothing=0.03)
            opt.zero_grad()
            L.backward()
            opt.step()
            pl.step()
    ag.eval()
    P = ag(Xd).argmax(1)
    print(
        'dogruluk',
        (P == Yd).float().mean().item(),
        [round((P[Yd == k] == k).float().mean().item(), 2) for k in range(10)],
    )
    w = [ag[0], ag[3], ag[5]]
    json.dump(
        {
            'sinif': SINIF,
            'boy': [400, 96, 48, 10],
            'dogruluk': round((P == Yd).float().mean().item(), 3),
            'W': [[round(v, 4) for v in l.weight.detach().flatten().tolist()] for l in w],
            'b': [[round(v, 4) for v in l.bias.tolist()] for l in w],
            'ornek': [
                [[[round(x, 3), round(y, 3)] for x, y in c] for c in boz(URET[k]())] for k in range(10)
            ],
        },
        open(sys.argv[1] + '/goz.json', 'w'),
        ensure_ascii=False,
        separators=(',', ':'),
    )
    np.save(sys.argv[2], Xd[:100].numpy()) if len(sys.argv) > 2 else None
