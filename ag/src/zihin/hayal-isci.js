// Hayal ağını sayfayı dondurmadan ayrı bir iş parçacığında çalıştırır
import { Hayal } from './hayal.js';

let ag;

onmessage = ({ data }) => {
  if (data.ag) {
    ag = new Hayal(data.ag);
    return;
  }
  const y = ag.yolculuk(data.adet, data.c);
  postMessage({ no: data.no, y }, [y.buffer]);
};
