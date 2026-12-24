// Ortak çizim araçları

export const TAU = Math.PI * 2;
export const MUREKKEP = '#1c1a17';

export function daire(c, x, y, r) {
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
}

// Bakış noktası: artı, çevresinde süre doldukça kapanan halka
export function arti(c, x, y, s, p = null, renk = MUREKKEP) {
  c.save();
  c.strokeStyle = renk;
  c.lineWidth = s * 0.16;
  c.beginPath();
  c.moveTo(x - s * 0.5, y);
  c.lineTo(x + s * 0.5, y);
  c.moveTo(x, y - s * 0.5);
  c.lineTo(x, y + s * 0.5);
  c.stroke();

  if (p !== null) {
    c.lineWidth = s * 0.14;
    c.beginPath();
    c.arc(x, y, s * 1.05, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, Math.max(0.001, p)));
    c.stroke();
  }
  c.restore();
}

export const tuvalYap = (w, h) => {
  const t = document.createElement('canvas');
  t.width = Math.max(1, Math.round(w));
  t.height = Math.max(1, Math.round(h));
  return t;
};
