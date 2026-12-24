"""Harf harf okuyan küçük bir dönüştürücü (transformer). Kullanım: python dil.py metin.txt ../public/model"""

import sys, json, math, time, torch, torch.nn as nn, torch.nn.functional as F

torch.manual_seed(7)
METIN = open(sys.argv[1]).read()
CIKIS = sys.argv[2]
HARF = ''.join(sorted(set(METIN)))
K = {c: i for i, c in enumerate(HARF)}
V = len(HARF)
D, KAFA, KAT, BAG = 96, 4, 3, 72
aygit = 'mps' if torch.backends.mps.is_available() else 'cpu'
veri = torch.tensor([K[c] for c in METIN], dtype=torch.long)
n = int(len(veri) * 0.97)


class Olcek(nn.Module):  # RMSNorm
    def __init__(s):
        super().__init__()
        s.g = nn.Parameter(torch.ones(D))

    def forward(s, x):
        return x * s.g / (x.pow(2).mean(-1, keepdim=True) + 1e-5).sqrt()


class Kat(nn.Module):
    def __init__(s):
        super().__init__()
        s.n1, s.n2 = Olcek(), Olcek()
        s.qkv = nn.Linear(D, 3 * D, bias=False)
        s.o = nn.Linear(D, D, bias=False)
        s.a = nn.Linear(D, 4 * D, bias=False)
        s.b = nn.Linear(4 * D, D, bias=False)

    def forward(s, x):
        B, T, _ = x.shape
        q, k, v = [t.view(B, T, KAFA, D // KAFA).transpose(1, 2) for t in s.qkv(s.n1(x)).split(D, -1)]
        x = x + s.o(F.scaled_dot_product_attention(q, k, v, is_causal=True).transpose(1, 2).reshape(B, T, D))
        return x + s.b(F.relu(s.a(s.n2(x))))


class Ag(nn.Module):
    def __init__(s):
        super().__init__()
        s.e = nn.Embedding(V, D)
        s.p = nn.Embedding(BAG, D)
        s.k = nn.ModuleList(Kat() for _ in range(KAT))
        s.n = Olcek()
        for w in s.parameters():
            if w.dim() > 1:
                nn.init.normal_(w, 0, 0.04)

    def forward(s, i):
        x = s.e(i) + s.p(torch.arange(i.shape[1], device=i.device))
        for k in s.k:
            x = k(x)
        return s.n(x) @ s.e.weight.T


def parti(b=128, dogrula=False):
    d, o = (veri[n:], 0) if dogrula else (veri[:n], 0)
    j = torch.randint(len(d) - BAG - 1, (b,))
    x = d[j[:, None] + torch.arange(BAG + 1)].to(aygit)
    return x[:, :-1], x[:, 1:]


def yaz(ad):
    """Her satır için bir ölçek + int8."""
    olcek, govde = [], []
    for w in ag.state_dict().values():
        w = w.detach().cpu()
        w = w if w.dim() > 1 else w[None]
        s = w.abs().amax(1, keepdim=True).clamp_min(1e-8) / 127
        olcek.append(s.flatten())
        govde.append((w / s).round().to(torch.int8).flatten())
    with open(f'{CIKIS}/{ad}', 'wb') as f:
        f.write(torch.cat(olcek).float().numpy().tobytes())
        f.write(torch.cat(govde).numpy().tobytes())


@torch.no_grad()
def ornek(bas, uz=60, isi=0.7):
    x = torch.tensor([[K[c] for c in bas]], device=aygit)
    for _ in range(uz):
        p = F.softmax(ag(x[:, -BAG:])[0, -1] / isi, -1)
        x = torch.cat([x, torch.multinomial(p, 1)[None]], 1)
    return ''.join(HARF[i] for i in x[0].tolist())


ag = Ag().to(aygit)
print('parametre', sum(p.numel() for p in ag.parameters()), 'harf', V, flush=True)
ADIM = 7000
KAYIT = [0, 60, 150, 350, 800, 1800, 3500, 7000]
GOMME = sorted(set(KAYIT + [20, 40, 90, 120, 200, 260, 450, 600, 1100, 1400, 2300, 2800, 4300, 5500]))
opt = torch.optim.AdamW(ag.parameters(), 3e-3, weight_decay=0.02)
gom, kay = [], []
t0 = time.time()
ort = math.log(V)
for a in range(ADIM + 1):
    if a in GOMME:
        gom.append((a, ag.e.weight.detach().cpu().clone()))
    if a in KAYIT:
        with torch.no_grad():
            L = (
                sum(
                    F.cross_entropy(ag(x).flatten(0, 1), y.flatten()).item()
                    for x, y in [parti(256, True) for _ in range(4)]
                )
                / 4
            )
        yaz(f'dil{len(kay)}.bin')
        kay.append({'adim': a, 'kayip': round(L, 4)})
        print(
            a, round(L, 3), round(time.time() - t0), 's |', ornek('\nben ').replace('\n', ' / '), flush=True
        )
    lr = 3e-3 * min(1, (a + 1) / 100) * (0.5 + 0.5 * math.cos(math.pi * a / ADIM)) + 1e-5
    for g in opt.param_groups:
        g['lr'] = lr
    x, y = parti()
    L = F.cross_entropy(ag(x).flatten(0, 1), y.flatten())
    opt.zero_grad()
    L.backward()
    nn.utils.clip_grad_norm_(ag.parameters(), 1.0)
    opt.step()

# Harflerin yeri: son hâlin 3 ana ekseni; her ara kayıt aynı eksenlere izdüşürülür.
abc = [i for i, c in enumerate(HARF) if c.isalpha()]
son = gom[-1][1][abc]
ort = son.mean(0)
_, _, Vt = torch.linalg.svd(son - ort)
yer = []
for a, e in gom:
    q = (e[abc] - e[abc].mean(0)) @ Vt[:3].T
    yer.append({'adim': a, 'yer': [[round(v, 3) for v in r] for r in q.tolist()]})
json.dump(
    {
        'harf': HARF,
        'D': D,
        'kafa': KAFA,
        'kat': KAT,
        'bag': BAG,
        'sekil': [[k, list(v.shape) if v.dim() > 1 else [1, v.numel()]] for k, v in ag.state_dict().items()],
        'kayit': kay,
        'abece': [HARF[i] for i in abc],
        'gomme': yer,
        'cumle': METIN.count('\n'),
        'karakter': len(METIN),
    },
    open(f'{CIKIS}/dil.json', 'w'),
    ensure_ascii=False,
)
for b in ['deniz ', 'ahmet ', 'ipi ', 'sen ', 'yalnızlık ', 'beni ']:
    print(ornek('\n' + b, 70, 0.7).strip().split('\n')[0])
# Ünlüler kendiliğinden ayrışmış mı?
u = [HARF[i] in 'aeıioöuüâ' for i in abc]
q = F.normalize(son - ort, dim=1)
C = q @ q.T
u = torch.tensor(u)
iu = lambda m1, m2: C[m1][:, m2].mean().item()
print('unlu-unlu', iu(u, u), 'unlu-unsuz', iu(u, ~u), 'unsuz-unsuz', iu(~u, ~u))
for k, i in enumerate(abc):
    o = C[k].clone()
    o[k] = -9
    print(HARF[i], ''.join(HARF[abc[j]] for j in o.topk(3).indices.tolist()), end='  ')
