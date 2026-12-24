// Göz kartı. "ÇOĞU" bilerek iki kez yazılı: satır sonu ve satır başı
export const SATIR = ['BU SİTEDE', 'GÖRECEKLERİNİN ÇOĞU', 'ÇOĞU EKRANDA YOK'];

export const HARF = {
  Y: ['10001', '01010', '00100', '00100', '00100'],
  O: ['01110', '10001', '10001', '10001', '01110'],
  K: ['10001', '10010', '11100', '10010', '10001'],
};

// 5×5 kılavuza oturan kalın harfler
export function optotip(c, h, x, y, s) {
  const u = s / 5;
  c.beginPath();
  c.lineWidth = u;
  const X = (a) => x + a * u;
  const Y = (a) => y + a * u;
  c.lineCap = 'butt';
  c.lineJoin = 'miter';

  if (h === 'O') {
    c.arc(X(2.5), Y(2.5), 2 * u, 0, Math.PI * 2);
    c.stroke();
    return;
  }

  c.save();
  c.beginPath();
  c.rect(x, y, s, s);
  c.clip();
  c.beginPath();
  if (h === 'Y') {
    c.moveTo(X(0.05), Y(-0.6));
    c.lineTo(X(2.5), Y(2.75));
    c.lineTo(X(4.95), Y(-0.6));
    c.moveTo(X(2.5), Y(2.4));
    c.lineTo(X(2.5), Y(5));
  }
  if (h === 'K') {
    c.moveTo(X(0.5), Y(0));
    c.lineTo(X(0.5), Y(5));
    c.moveTo(X(4.9), Y(-0.5));
    c.lineTo(X(0.7), Y(3.35));
    c.moveTo(X(1.95), Y(1.95));
    c.lineTo(X(4.75), Y(5.4));
  }
  c.stroke();
  c.restore();
}

export function kapakCiz({ c, w, h }, vurgu = 0) {
  c.fillStyle = '#f3f1ea';
  c.fillRect(0, 0, w, h);
  c.fillStyle = c.strokeStyle = '#1c1a17';
  const dar = w < 620;
  const s = Math.min(w * (dar ? 0.215 : 0.2), h * 0.4);
  const ara = s * 0.42;
  const sat = Math.min(w * (dar ? 0.062 : 0.047), h * 0.075);
  const top = s + sat * 5.6;
  const y0 = (h - top) / 2;
  const x0 = (w - s * 3 - ara * 2) / 2;
  ['Y', 'O', 'K'].forEach((q, i) => optotip(c, q, x0 + i * (s + ara), y0, s));

  c.textAlign = 'center';
  c.textBaseline = 'alphabetic';
  let y = y0 + s + sat * 2.1;

  SATIR.forEach((q, i) => {
    const b = sat * [1, 0.86, 0.74][i] * (dar && i ? 0.92 : 1);
    c.font = `700 ${b}px "Atkinson Hyperlegible Next Variable", sans-serif`;
    c.letterSpacing = `${b * (dar ? 0.12 : 0.22)}px`;
    const W = c.measureText(q).width;
    if (vurgu > 0 && i) {
      const e = c.measureText('ÇOĞU').width;
      const x = i === 1 ? w / 2 + W / 2 - e : w / 2 - W / 2;
      c.fillStyle = '#e8542f';
      c.fillRect(x - b * 0.2, y - b * 0.98, (e + b * 0.16) * vurgu, b * 1.26);
      c.fillStyle = '#1c1a17';
    }
    c.fillText(q, w / 2 + b * 0.1, y);
    y += sat * 1.75;
  });

  c.letterSpacing = '0px';
}

export default {
  id: 'kapak',
  ad: 'Kart',
  zemin: '#f3f1ea',
  canli: false,
  ciz: (k) => kapakCiz(k),
  adimlar: [
    {
      y: 'Okuduysan başlayalım.<small>Dönen ve titreşen desenler var. Işığa duyarlı epilepsin varsa devam etme.</small>',
      d: [['Başla']],
    },
  ],
};
