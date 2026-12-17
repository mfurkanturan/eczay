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
  const sayiTokenlari = qTokenlar.filter((t) => /^\d/.test(t));
  // Sorguda ilaç adı yoksa ("10 mg tablet") eşleme yapılmaz.
  if (adTokenlari.length === 0) return [];

  // Sorguda açıkça yazılan güçler ("50MG", "3 mg"). Ürün gücüyle çelişirse otomatik seçilmez.
  const istenenGucler = [...ham.matchAll(/(\d+(?:[.,]\d+)?)\s*mg\b/gi)].map((m) =>
    Number(m[1]!.replace(",", ".")),
  );

  const adaylar = urunTokenlari
    .map(({ urun, tokenlar }) => {
      const uyar = (t: string) => tokenlar.some((x) => tokenUyar(t, x));
      return {
        urun,
        adPuani: adTokenlari.filter(uyar).length / adTokenlari.length,
        sayiEslesen: sayiTokenlari.filter(uyar).length,
        gucCelisir:
          istenenGucler.length > 0 && !urun.etkenler.some((e) => istenenGucler.includes(e.miktarMg)),
      };
    })
    .filter((x) => x.adPuani > 0)
    .sort((a, b) => b.adPuani - a.adPuani || b.sayiEslesen - a.sayiEslesen);

  const ilk = adaylar[0];
  if (!ilk) return [];
  const esitSayisi = adaylar.filter(
    (x) => x.adPuani === ilk.adPuani && x.sayiEslesen === ilk.sayiEslesen,
  ).length;

  return adaylar.map((x) => {
    const tekil = x === ilk && esitSayisi === 1;
    let guven = x.adPuani * (tekil ? 1 : 0.85);
    if (x.gucCelisir) guven *= 0.85;
    return { urun: x.urun, guven };
  });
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
