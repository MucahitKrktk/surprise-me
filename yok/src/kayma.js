// Sana söylenmeyen değişim: kartın çevresi renk değiştirir, kart küçülür
import { lch, kar, kis } from './renk.js';

// en hızlı: 170 saniyede baştan sona
export const BAS_TON = 78;
export const SON_TON = 262;
export const KUCUK = 0.86;
export const HIZ = 1 / 170;
export const cevre = (p) => lch(0.76, 0.105, kar(BAS_TON, SON_TON, kis(p)));
export const olcek = (p) => kar(1, KUCUK, kis(p));
export const kaydir = (p, hedef, dt) => Math.min(Math.max(p, hedef), p + dt * HIZ);
