// Yapıştır-ayrıştır adaptörü: eczane ekranından kopyalanan metni ilaç satırlarına çevirir.
// Kimlik içerebilecek satırlar (TC, isim, doğum tarihi, adres, telefon) daha ayrıştırılmadan atılır.

import type { HamIlac } from "./types";

const PII_SATIR = [
  /\b\d{11}\b/, // TC kimlik no
  /^\s*(ad|adı|soyad|soyadı|ad soyad|adı soyadı|hasta|t\.?\s?c\.?|kimlik|doğum|dogum|telefon|tel|adres|protokol)\b/i,
  /\b0?5\d{2}[\s-]?\d{3}[\s-]?\d{2}[\s-]?\d{2}\b/, // cep telefonu
];

const DOZ = /(\d+\s*[xX×*]\s*\d+(?:[.,]\d+)?(?:\s*\/\s*\d+)?)/;

export interface YapistirSonucu {
  ilaclar: HamIlac[];
  atilanSatir: number;
}

export function yapistirAyristir(metin: string): YapistirSonucu {
  const ilaclar: HamIlac[] = [];
  let atilanSatir = 0;

  for (const satir of metin.split(/\r?\n/)) {
    const s = satir.trim();
    if (!s) continue;
    if (PII_SATIR.some((r) => r.test(s))) {
      atilanSatir++;
      continue;
    }
    if (!/[a-zA-ZçğıöşüÇĞİÖŞÜ]{3,}/.test(s)) continue;

    const doz = s.match(DOZ)?.[1];
    const sorgu = (doz ? s.replace(doz, " ") : s).replace(/\s+/g, " ").trim();
    if (sorgu) ilaclar.push({ sorgu, ...(doz ? { dozMetni: doz } : {}) });
  }
  return { ilaclar, atilanSatir };
}
