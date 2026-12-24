"""Hayal kuran ağ: rastgele tozu bir biçime akıtan hız alanı (flow matching). Kullanım: python hayal.py ../public/model onizleme.npy"""

import sys, json, math, time, numpy as np, torch, torch.nn as nn
from bicim import dolgu

torch.manual_seed(5)
rng = np.random.default_rng(5)
AD = ['kedi', 'kuş', 'el', 'lale', 'gemi']
N = len(AD)
hedef = [torch.tensor(dolgu(a, 60000, rng), dtype=torch.float32) for a in AD]
FR = [1, 2, 4, 8, 14]
M = 'mps' if torch.backends.mps.is_available() else 'cpu'


def girdi(x, t, c):
    f = (
        [x]
        + [g(x * k * math.pi / 1.5) for k in FR for g in (torch.sin, torch.cos)]
        + [t, torch.sin(t * math.pi), torch.cos(t * math.pi), c]
    )
    return torch.cat(f, 1)


G = 2 + 4 * len(FR) + 3 + N
H = 144
ag = nn.Sequential(
    nn.Linear(G, H), nn.SiLU(), nn.Linear(H, H), nn.SiLU(), nn.Linear(H, H), nn.SiLU(), nn.Linear(H, 2)
).to(M)
A = 30000
opt = torch.optim.AdamW(ag.parameters(), 2e-3, weight_decay=1e-4)
ema = [p.detach().clone() for p in ag.parameters()]
t0 = time.time()
top = 0
T_ = torch.stack(hedef).to(M)
for a in range(A):
    n = 8192
    k = torch.randint(N, (n,), device=M)
    x1 = T_[k, torch.randint(60000, (n,), device=M)]
    x0 = torch.randn(n, 2, device=M) * 0.9
    t = torch.rand(n, 1, device=M) ** 0.45  # ayrıntı sona doğru belirir
    c = torch.nn.functional.one_hot(k, N).float()
    L = ((ag(girdi(x0 * (1 - t) + x1 * t, t, c)) - (x1 - x0)) ** 2).mean()
    opt.zero_grad()
    L.backward()
    opt.step()
    top += L.detach()
    for g in opt.param_groups:
        g['lr'] = 3e-3 * (0.5 + 0.5 * math.cos(math.pi * a / A)) + 1e-5
    d = min(0.999, a / (a + 50))
    for e, p in zip(ema, ag.parameters()):
        e.mul_(d).add_(p.detach(), alpha=1 - d)
    if a % 4000 == 3999:
        print(a, round(top.item() / 4000, 4), round(time.time() - t0), 's', flush=True)
        top = 0
for e, p in zip(ema, ag.parameters()):
    p.data.copy_(e)
ag = ag.cpu()
with torch.no_grad():
    o = []
    for k in range(N):
        x = torch.randn(6000, 2) * 0.9
        c = torch.zeros(6000, N)
        c[:, k] = 1
        S = 15
        for s in range(S):
            a, b = 1 - (1 - s / S) ** 1.5, 1 - (1 - (s + 1) / S) ** 1.5
            x = x + ag(girdi(x, torch.full((6000, 1), a), c)) * (b - a)
        o.append(x.numpy())
    np.save(sys.argv[2], np.stack(o))
l = [m for m in ag if isinstance(m, nn.Linear)]
json.dump(
    {
        'ad': AD,
        'fr': FR,
        'boy': [G, H, H, H, 2],
        'W': [[round(v, 4) for v in m.weight.detach().flatten().tolist()] for m in l],
        'b': [[round(v, 4) for v in m.bias.tolist()] for m in l],
    },
    open(sys.argv[1] + '/hayal.json', 'w'),
    ensure_ascii=False,
    separators=(',', ':'),
)
