// node yap/hepsi.mjs [ad…]  — yapıları paralel kurar
import { Worker, isMainThread, workerData, parentPort } from 'node:worker_threads';

const AD = ['petra', 'kolezyum', 'cin', 'machu', 'chichen', 'taj', 'rio', 'insan'];

if (isMainThread) {
  const l = process.argv.slice(2).filter((a) => AD.includes(a));
  const s = [...(l.length ? l : AD)];

  const is = () => {
    const a = s.shift();
    if (!a) return;
    const t = Date.now();
    const w = new Worker(new URL(import.meta.url), {
      workerData: a,
      resourceLimits: { maxOldGenerationSizeMb: 4096 },
    });
    w.on('message', (m) => console.log(m, `(${((Date.now() - t) / 1e3).toFixed(1)} sn)`));
    w.on('error', (e) => {
      console.error(a, e);
      process.exitCode = 1;
    });
    w.on('exit', is);
  };

  for (let i = 0; i < 5; i++) {
    is();
  }
} else {
  const { kur } = await import(`./${workerData}.mjs`);
  const { hacim, yaz, ayikla } = await import('./kayit.mjs');
  const { Y, h } = kur();
  ayikla(Y);
  if (process.env.KABA && h) {
    h.h *= 1.7;
    h.isin = 28;
  }
  parentPort.postMessage(
    yaz(Y, h ? hacim(Y, h) : null, new URL(`../public/yapi/${workerData}.bin`, import.meta.url)),
  );
}
