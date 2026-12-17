// Normalizasyon: ürün eşleme (ad/barkod → ürün → ATC) ve doz ayrıştırma.
// Bkz. docs/ARCHITECTURE.md §4.3

import type { Urun } from "./types";

/** Bulanık eşlemede bu güvenin altında otomatik seçim yapılmaz (§13). */
export const ESLEME_ESIGI = 0.9;

export function metniNormallestir(s: string): string {
  return s
    .toLocaleLowerCase("tr-TR")
    .replace(/ı/g, "i")
    .replace(/ş/g, "s")
    .replace(/ğ/g, "g")
    .replace(/ü/g, "u")
    .replace(/ö/g, "o")
    .replace(/ç/g, "c")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

const FORM_KELIMELERI = new Set([
  "mg", "mcg", "ml", "tablet", "tb", "ftb", "kapsul", "kps", "film", "kapli", "surup",
  "ampul", "flakon", "kutu", "adet", "sase", "damla", "krem", "pomad",
]);

export interface UrunEslesme {
  urun: Urun;
  guven: number;
}

/**
 * Sorguya en uygun ürünleri güven puanıyla döndürür (yüksekten düşüğe).
 * Barkod tam eşleşmesi güven 1'dir. Aynı puanı alan birden çok ürün varsa
 * güven düşürülür; böylece eczacıdan seçim istenir (P7).
 */
export function urunBul(sorgu: string, urunler: Urun[]): UrunEslesme[] {
  const ham = sorgu.trim();
  if (!ham) return [];

  const barkodlu = urunler.find((u) => u.barkod && u.barkod === ham);
  if (barkodlu) return [{ urun: barkodlu, guven: 1 }];

  const urunTokenlari = urunler.map((urun) => ({
    urun,
    tokenlar: metniNormallestir([urun.ad, ...urun.etkenler.map((e) => e.ad)].join(" ")).split(" "),
  }));
  const tokenUyar = (t: string, x: string) => x === t || (t.length >= 4 && x.startsWith(t));

  // Hiçbir üründe geçmeyen tokenlar (kutu adedi, "FTB" gibi kısaltmalar) gürültü sayılır ve atılır.
  const sozluk = urunTokenlari.flatMap((u) => u.tokenlar);
  const qTokenlar = metniNormallestir(ham)
    .split(" ")
    .filter((t) => t && sozluk.some((x) => tokenUyar(t, x)));
  const adTokenlari = qTokenlar.filter((t) => /^[a-z]{3,}$/.test(t) && !FORM_KELIMELERI.has(t));
  // Sorguda ilaç adı yoksa ("10 mg tablet") eşleme yapılmaz.
  if (adTokenlari.length === 0) return [];

  const puanli = urunTokenlari
    .filter((u) => adTokenlari.some((t) => u.tokenlar.some((x) => tokenUyar(t, x))))
    .map(({ urun, tokenlar }) => {
      const eslesen = qTokenlar.filter((t) => tokenlar.some((x) => tokenUyar(t, x))).length;
      return { urun, puan: eslesen / qTokenlar.length };
    })
    .sort((a, b) => b.puan - a.puan);

  const enIyi = puanli[0]?.puan;
  if (enIyi === undefined) return [];
  const esitSayisi = puanli.filter((x) => x.puan === enIyi).length;

  return puanli.map((x) => ({
    urun: x.urun,
    guven: x.puan === enIyi && esitSayisi === 1 ? x.puan : x.puan * 0.85,
  }));
}

/**
 * "2x1", "1x1/2", "3 x 0,5" gibi metinleri birim güce göre mg/gün değerine çevirir.
 * Ayrıştırılamazsa "bilinmiyor" döner; motor bu durumda "kontrol edilemedi" der.
 */
export function dozAyristir(
  metin: string | undefined,
  gucMg: number | undefined,
): number | "bilinmiyor" {
  if (!metin || gucMg === undefined) return "bilinmiyor";
  const m = metin
    .replace(/,/g, ".")
    .match(/(\d+)\s*[xX×*]\s*(\d+(?:\.\d+)?)(?:\s*\/\s*(\d+))?/);
  if (!m) return "bilinmiyor";
  const siklik = Number(m[1]);
  let adet = Number(m[2]);
  if (m[3]) adet = adet / Number(m[3]);
  const sonuc = siklik * adet * gucMg;
  return Number.isFinite(sonuc) && sonuc > 0 ? sonuc : "bilinmiyor";
}
