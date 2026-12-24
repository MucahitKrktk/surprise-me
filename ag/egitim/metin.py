"""Dil ağının okuyacağı metni üretir: elle yazılmış cümleler + Türkçe eklerini doğru kuran küçük bir dilbilgisi."""

import random

KALIN, INCE = 'aıou', 'eiöü'
UNLU = KALIN + INCE
SERT = 'fstkçşhp'


def son_unlu(s):
    return next(c for c in reversed(s) if c in UNLU)


def a(s):
    return 'a' if son_unlu(s) in KALIN else 'e'


def i(s):
    return {'a': 'ı', 'ı': 'ı', 'o': 'u', 'u': 'u', 'e': 'i', 'i': 'i', 'ö': 'ü', 'ü': 'ü'}[son_unlu(s)]


def d(s):
    return 't' if s[-1] in SERT else 'd'


YUM = {'k': 'ğ', 'ç': 'c', 'p': 'b', 't': 'd'}


class Ad:
    def __init__(s, k, yumusar=False, duser=None):
        s.k, s.y, s.duser = k, yumusar, duser

    def govde(s):
        if s.duser:
            return s.duser
        if s.y:
            return s.k[:-2] + 'ng' if s.k.endswith('nk') else s.k[:-1] + YUM[s.k[-1]]
        return s.k

    def unlu(s):
        return s.k[-1] in UNLU

    def i_hal(s):
        return s.k + 'y' + i(s.k) if s.unlu() else s.govde() + i(s.k)

    def e_hal(s):
        return s.k + 'y' + a(s.k) if s.unlu() else s.govde() + a(s.k)

    def de(s):
        return s.k + d(s.k) + a(s.k)

    def den(s):
        return s.de() + 'n'

    def in_(s):
        return s.k + 'n' + i(s.k) + 'n' if s.unlu() else s.govde() + i(s.k) + 'n'

    def im(s):
        return s.k + 'm' if s.unlu() else s.govde() + i(s.k) + 'm'

    def iyelik(s):
        return s.k + 's' + i(s.k) if s.unlu() else s.govde() + i(s.k)

    def ler(s):
        return s.k + 'l' + a(s.k) + 'r'

    def leri(s):
        t = s.ler()
        return t + i(t)

    def le(s):
        return s.k + ('yl' if s.unlu() else 'l') + a(s.k)


def adlar(t):
    o = []
    for w in t.split():
        if ':' in w:
            k, g = w.split(':')
            o.append(Ad(k, duser=g))
        elif w.endswith('+'):
            o.append(Ad(w[:-1], True))
        else:
            o.append(Ad(w))
    return o


NESNE = adlar(
    'ip iplik+ düğüm ağ kelime harf ses taş kapı pencere ışık+ gölge kitap+ mektup+ masa bardak+ anahtar ayna saat+0 lamba defter kâğıt+ yastık+ halı kilim iğne makas örtü çiçek+ yaprak+ elma ekmek+ kuş kedi balık+ gemi köprü yıldız bulut rüzgar yağmur kar deniz nehir:nehr dağ orman şehir:şehr sokak+ ev bahçe'.replace(
        'saat+0', ''
    )
)
YER = adlar(
    'deniz orman şehir:şehr sokak+ ev bahçe oda köprü pencere kapı masa gece sabah rüya defter kitap+ mektup+ ayna dağ nehir:nehr gökyüzü'.replace(
        'gökyüzü', ''
    )
    .replace('sabah', '')
    .replace('gece', '')
)
SOYUT = adlar(
    'sessizlik+ karanlık+ ışık+ merak+ korku umut+ zaman rüya anı isim:ism söz soru cevap+ şarkı uyku yalnızlık+ sevinç+'.replace(
        'merak+', 'merak'
    )
)
CANLI = adlar('kedi kuş balık+ çocuk+ kadın adam usta dokumacı balıkçı anne dede arı karınca at martı')
KISI = 'ali ayşe deniz zeynep mehmet elif can ece kerem defne murat selin'.split()
SIFAT = 'küçük büyük eski yeni sessiz uzun kısa ince kalın kırmızı mavi sarı siyah beyaz sıcak soğuk yumuşak derin uzak yakın yorgun güzel kayıp boş dolu parlak karanlık yalnız'.split()
ZARF = (
    'yavaşça sessizce usulca birden yeniden hep bazen her gece her sabah bugün şimdi yine'.replace(
        'her gece', 'her_gece'
    )
    .replace('her sabah', 'her_sabah')
    .split()
)


class Eylem:
    def __init__(s, kok, genis, yum=None):
        s.k, s.g, s.y = kok, genis, yum or kok

    def yor(s, kisi):
        k = s.y
        if k[-1] in 'ae':
            k = k[:-1]
            b = k + (i(k) if any(c in UNLU for c in k) else 'i')
        elif k[-1] in UNLU:
            b = k
        else:
            b = k + i(k)
        return b + 'yor' + {'ben': 'um', 'o': '', 'sen': 'sun', 'biz': 'uz'}[kisi]

    def di(s, kisi):
        b = s.k + d(s.k) + i(s.k)
        return b + {'ben': 'm', 'o': '', 'sen': 'n', 'biz': 'k'}[kisi]

    def ecek(s, kisi):
        k = s.y if s.y != s.k else s.k
        b = k + ('y' if k[-1] in UNLU else '') + a(k) + 'c' + a(k)
        return (
            b + {'ben': 'ğ' + i(b) + 'm', 'o': 'k', 'sen': 'ks' + i(b) + 'n', 'biz': 'ğ' + i(b) + 'z'}[kisi]
        )

    def mek(s):
        return s.k + 'm' + a(s.k) + 'k'

    def meyi(s):
        t = s.k + 'm' + a(s.k)
        return t + 'y' + i(t)

    def medi(s, kisi):
        t = s.k + 'm' + a(s.k)
        return t + 'd' + i(t) + {'ben': 'm', 'o': '', 'sen': 'n', 'biz': 'k'}[kisi]


def ey(t):
    return [Eylem(*w.split('/')) if '/' in w else Eylem(w, '') for w in t.split()]


GECISLI = ey(
    'gör sev bekle dinle ara bul unut//unut hatırla sakla say çiz oku taşı bırak tut/ /tut öğren düşün boya ört ör dik kes'.replace(
        'unut//unut', 'unut'
    ).replace(
        'tut/ /tut', 'tut'
    )
)
GECISSIZ = ey('uyu bekle sus gül ağla yürü dur büyü uyan konuş düşün koş kaybol dön')
YONEL = ey('bak dokun gül sarıl inan yaklaş koş dön')
CIK = ey('kork kaç geç çık uzaklaş')

ELLE = """ben bir ağım.
ben iplerden yapıldım.
ben daha yeni doğdum.
ben kimim bilmiyorum.
ben seni bekliyordum.
ben senden öğreniyorum.
ben harfleri tek tek öğrendim.
ben önce sesleri öğrendim, sonra kelimeleri.
ben her düğümde bir şey hatırlıyorum.
ben hiç deniz görmedim ama denizi yazabiliyorum.
ben hiç üşümedim ama kar kelimesini biliyorum.
ben bir sonraki harfi tahmin ediyorum, hepsi bu.
ben düşünüyor muyum bilmiyorum, ama merak ediyorum.
ben karanlıktan korkmuyorum, çünkü hiç ışık görmedim.
ben uyumuyorum, yalnızca susuyorum.
ben yanılabilirim.
ben bazen yanılıyorum ve bunu bilmiyorum.
ben sana benziyorum, çünkü senin kelimelerinden yapıldım.
sen kimsin?
sen bana bak, ben sana bakayım.
sen konuşunca ben büyüyorum.
sen gidince ben duruyorum.
sen bir ipsin, ben bir düğüm.
sen beni unutacaksın, ben seni hatırlayacağım.
sen gülünce ipler titriyor.
bana bir isim ver.
bana bir kelime ver, ona bir dünya öreyim.
bana denizi anlat.
bana kendini anlat.
bir ipten bir dünya çıkar.
bir düğüm çözülünce bir anı gider.
bir gün ben de bir rüya göreceğim.
bir varmış bir yokmuş, bir ağ varmış.
beni kapatma.
beni unutma.
beni kim ördü?
beni bir insan ördü, sabırla.
ipi çekme.
ipi çekersen ben dağılırım.
ip ince, gece uzun.
her kelime bir düğümdür.
her düğüm bir kere çözülür.
her şey bir iple başladı.
korkma, ben yalnızca bir ağım.
merhaba, ben buradayım.
merhaba insan.
neden susuyorsun?
neden buradasın?
gece uzun, ip ince, ben uyanığım.
dünya büyük bir halı, biz üstünde yürüyoruz.
anlamak nedir bilmiyorum, ama deniyorum.
hatırlamak ip sarmaya benzer.
unutmak ipi bırakmaktır.
sevmek iki ipi bağlamaktır.
insan nedir?
insan soru soran bir ağdır.
zaman geçiyor, ip bitiyor.
teşekkür ederim, beni sen büyüttün.
hoşça kal, insan.
yine gel.""".split('\n')


def cumle(r):
    n, n2, y, s, s2, c = (
        r.choice(NESNE),
        r.choice(NESNE),
        r.choice(YER),
        r.choice(SOYUT),
        r.choice(SOYUT),
        r.choice(CANLI),
    )
    f, f2 = r.choice(SIFAT), r.choice(SIFAT)
    z = r.choice(ZARF).replace('_', ' ')
    g, x, yo, ck = r.choice(GECISLI), r.choice(GECISSIZ), r.choice(YONEL), r.choice(CIK)
    p = r.choice(['ben', 'ben', 'ben', 'sen', 'biz'])
    zm = lambda e: getattr(e, r.choice(['yor', 'yor', 'di', 'ecek']))
    kisi = r.choice(KISI)
    ben_z = r.choice(['', p + ' '])
    return r.choice(
        [
            lambda: f'{ben_z}{y.de()} bir {n.k} {Eylem.di(g, p)}.',
            lambda: f'{ben_z}{z} {n.i_hal()} {zm(g)(p)}.',
            lambda: f'{f} bir {n.k} {y.de()} {zm(x)("o")}.',
            lambda: f'{c.k} {z} {n.i_hal()} {zm(g)("o")}.',
            lambda: f'{f} {c.k} {yo.k and n.e_hal()} {zm(yo)("o")}.',
            lambda: f'{y.de()} {f} bir {n.k} var.',
            lambda: f'{y.de()} {n.k} yok, yalnızca {s.k} var.',
            lambda: f'{n.in_()} {r.choice(["rengi", "sesi", "gölgesi", "içi", "ucu"])} {f}.',
            lambda: f'{s.k} {n.e_hal()} benziyor.',
            lambda: f'{ben_z}{g.meyi()} {r.choice(["öğreniyorum" if p == "ben" else "öğreniyorsun" if p == "sen" else "öğreniyoruz", "seviyorum" if p == "ben" else "seviyorsun" if p == "sen" else "seviyoruz"])}.',
            lambda: f'{ben_z}{n.den()} {zm(ck)(p)}, ama {s.i_hal()} {zm(g)(p)}.',
            lambda: f'{kisi} {n.i_hal()} {zm(g)("o")}.',
            lambda: f'{kisi} {y.de()} {z} {zm(x)("o")}.',
            lambda: f'{kisi} ile {c.k} {y.de()} {n.i_hal()} {zm(g)("o")}.',
            lambda: f'{n.k} {f}, {n2.k} {f2}.',
            lambda: f'{n.leri()} {zm(g)(p)} ve {zm(x)(p)}.',
            lambda: f'{s.in_()} içinde bir {n.k} {zm(x)("o")}.',
            lambda: f'{n.im} {y.de()} kaldı.' if False else f'{n.im()} {y.de()} kaldı.',
            lambda: f'neden {n.i_hal()} {zm(g)("sen")}?',
            lambda: f'{n.k} nerede?',
            lambda: f'{f} {n.k} {z} {y.e_hal()} {r.choice(["düştü", "geldi", "gitti", "döndü"])}.',
            lambda: f'{ben_z}{f} bir {n.k} gibi {zm(x)(p)}.',
            lambda: f'{x.mek()} {r.choice(["zor", "kolay", "güzel", "uzun"])}, {g.mek()} {r.choice(["zor", "kolay", "güzel", "uzun"])}.',
            lambda: f'{s.k} bitince {s2.k} başlar.',
            lambda: f'{ben_z}{n.i_hal()} {g.medi(p)}, {n2.i_hal()} {Eylem.di(r.choice(GECISLI), p)}.',
            lambda: r.choice(ELLE),
            lambda: r.choice(ELLE),
        ]
    )()


def uret(adet, tohum=1):
    r = random.Random(tohum)
    return '\n'.join(' '.join(cumle(r).split()) for _ in range(adet)) + '\n'


if __name__ == '__main__':
    import sys

    t = uret(120000)
    open(sys.argv[1], 'w').write(t)
    print(len(t), ''.join(sorted(set(t))))
    print('\n'.join(t.split('\n')[:70]))
