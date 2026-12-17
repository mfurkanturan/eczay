// Yapıştır-ayrıştır adaptörü: eczane ekranından kopyalanan metni ilaç satırlarına çevirir.
//
// Beyaz liste yaklaşımı: bir satır yalnızca (a) bilgi tabanındaki bir ilaç adını içeriyorsa
// veya (b) doz kalıbı ("1x1", "2x1/2") taşıyorsa ilaç satırı sayılır. Geri kalan her satır
// (etiketsiz isim, hekim adı, reçete no, adres...) kimlik içerebileceği varsayılarak atılır.
// Ek güvence olarak bilinen kimlik desenleri (TC, telefon, etiketli alanlar) her durumda atılır.

import { urunBul } from "./normalize";
import type { HamIlac, Urun } from "./types";

const PII_SATIR = [
  /\b\d{11}\b/, // TC kimlik no
  /^\s*(ad|adı|soyad|soyadı|ad soyad|adı soyadı|hasta|t\.?\s?c\.?|tckn|kimlik|doğum|dogum|telefon|tel|adres|protokol|dr|doktor|hekim|reçete no|recete no|e-?reçete|e-?recete)\b/i,
  /\b0?5\d{2}[\s-]?\d{3}[\s-]?\d{2}[\s-]?\d{2}\b/, // cep telefonu
];

const DOZ = /(\d+\s*[xX×*]\s*\d+(?:[.,]\d+)?(?:\s*\/\s*\d+)?)/;

export interface YapistirSonucu {
  ilaclar: HamIlac[];
  atilanSatir: number;
}

export function yapistirAyristir(metin: string, urunler: Urun[]): YapistirSonucu {
  const ilaclar: HamIlac[] = [];
  let atilanSatir = 0;

  for (const satir of metin.split(/\r?\n/)) {
    const s = satir.trim();
    if (!s) continue;
    if (PII_SATIR.some((r) => r.test(s))) {
      atilanSatir++;
      continue;
    }

    const doz = s.match(DOZ)?.[1];
    const sorgu = (doz ? s.replace(doz, " ") : s).replace(/\s+/g, " ").trim();
    // Dozsuz satırda güç/kutu sayısı da aranır: binlerce marka arasında bir kişi adı rastlantıyla eşleşebilir.
    const ilacaBenziyor = /\d/.test(sorgu) && urunBul(sorgu, urunler).length > 0;

    if (!sorgu || (!doz && !ilacaBenziyor)) {
      atilanSatir++;
      continue;
    }
    ilaclar.push({ sorgu, ...(doz ? { dozMetni: doz } : {}) });
  }
  return { ilaclar, atilanSatir };
}
