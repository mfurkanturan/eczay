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
const tokenUyar = (t: string, x: string) => x === t || (t.length >= 4 && x.startsWith(t));

/** Liste büyük (binlerce ürün): tokenlar liste başına bir kez hazırlanır. */
const dizinler = new WeakMap<Urun[], ReturnType<typeof dizinKur>>();
function dizinKur(urunler: Urun[]) {
  const kayitlar = urunler.map((urun) => {
    // Kombine ürünün listedeki adı "a and b" biçimindedir: her bileşen ayrı sayılır.
    const etkenTokenlari = urun.etkenler.flatMap((e) => e.ad.split(/ and |,|\+/).map((b) => metniNormallestir(b).split(" ")));
    const ad = metniNormallestir(urun.ad);
    return { urun, ad, etkenTokenlari, tokenlar: [...ad.split(" "), ...etkenTokenlari.flat()] };
  });
  return {
    kayitlar,
    sozluk: [...new Set(kayitlar.flatMap((k) => k.tokenlar))],
    etkenSozlugu: [...new Set(kayitlar.flatMap((k) => k.etkenTokenlari.flat()))],
  };
}

const atcKumesi = (u: Urun) => u.etkenler.map((e) => e.atc).sort().join("+");
/** Aynı etkenler, aynı güçler. */
const imza = (u: Urun) => u.etkenler.map((e) => `${e.atc}:${e.miktarMg}`).join("+");

export function urunBul(sorgu: string, urunler: Urun[]): UrunEslesme[] {
  const ham = sorgu.trim();
  if (!ham) return [];

  const barkodlu = urunler.find((u) => u.barkod && u.barkod === ham);
  if (barkodlu) return [{ urun: barkodlu, guven: 1 }];

  let dizin = dizinler.get(urunler);
  if (!dizin) dizinler.set(urunler, (dizin = dizinKur(urunler)));
  const { kayitlar, sozluk, etkenSozlugu } = dizin;

  // Hiçbir üründe geçmeyen tokenlar atılır; atılan bir sözcükse güven düşer (başka bir ilaç adı olabilir).
  const tumu = metniNormallestir(ham).split(" ").filter(Boolean);
  const qTokenlar = tumu.filter((t) => sozluk.some((x) => tokenUyar(t, x)));
  const adSozcugu = (t: string) => /^[a-z]{3,}$/.test(t) && !FORM_KELIMELERI.has(t);
  const adTokenlari = qTokenlar.filter(adSozcugu);
  const sayiTokenlari = qTokenlar.filter((t) => /^\d/.test(t));
  const yabanci = tumu.some((t) => adSozcugu(t) && !qTokenlar.includes(t));
  // Sorguda ilaç adı yoksa ("10 mg tablet") eşleme yapılmaz.
  if (adTokenlari.length === 0) return [];
  const etkenYazilmis = adTokenlari.some((t) => etkenSozlugu.some((x) => tokenUyar(t, x)));

  // Sorguda açıkça yazılan güçler ("50MG", "3 mg"). Ürün gücüyle çelişirse otomatik seçilmez.
  const istenenGucler = [...ham.matchAll(/(\d+(?:[.,]\d+)?)\s*(mg|g|gr)\b/gi)].map(
    (m) => Number(m[1]!.replace(",", ".")) * (m[2]!.toLowerCase() === "mg" ? 1 : 1000),
  );

  // Ürün adı aynen yazıldıysa (listeden seçildiyse) belirsizlik yoktur.
  const anahtar = tumu.join(" ");
  const tamAd = kayitlar.find((k) => k.ad === anahtar)?.urun;

  const adaylar = kayitlar
    .map(({ urun, tokenlar, etkenTokenlari }) => {
      const uyar = (t: string) => tokenlar.some((x) => tokenUyar(t, x));
      const adPuani = adTokenlari.filter(uyar).length / adTokenlari.length;
      if (adPuani === 0) return undefined;
      const gucBilinmiyor = urun.etkenler.every((e) => !e.miktarMg);
      return {
        urun,
        adPuani,
        sayiEslesen: sayiTokenlari.filter(uyar).length,
        gucCelisir:
          istenenGucler.length > 0 &&
          !(gucBilinmiyor
            ? istenenGucler.every((g) => tokenlar.includes(String(g)))
            : urun.etkenler.some((e) => istenenGucler.includes(e.miktarMg))),
        // "sitagliptin" yazıldıysa, yanında başka etken taşıyan kombine ürünler geride kalır.
        fazlaEtken: etkenYazilmis
          ? etkenTokenlari.filter((e) => !adTokenlari.some((t) => e.some((x) => tokenUyar(t, x)))).length
          : 0,
      };
    })
    .filter((x) => x !== undefined)
    .sort(
      (a, b) =>
        b.adPuani - a.adPuani ||
        Number(a.gucCelisir) - Number(b.gucCelisir) ||
        a.fazlaEtken - b.fazlaEtken ||
        b.sayiEslesen - a.sayiEslesen,
    );

  const ilk = adaylar[0];
  if (!ilk) return [];
  const esitler = adaylar.filter(
    (x) =>
      x.adPuani === ilk.adPuani && x.gucCelisir === ilk.gucCelisir &&
      x.fazlaEtken === ilk.fazlaEtken && x.sayiEslesen === ilk.sayiEslesen,
  );
  // Eşit adaylar aynı etken ve güçteyse (yalnızca marka/kutu farkı) seçim sormaya gerek yok.
  // Gücü okunamayan adaylar, gücü bilinenler tek seçenekte birleşiyorsa hesaba katılmaz.
  const gucluler = esitler.filter((x) => x.urun.etkenler.every((e) => e.miktarMg));
  const belirsiz =
    esitler.some((x) => atcKumesi(x.urun) !== atcKumesi(ilk.urun)) ||
    new Set(gucluler.map((x) => imza(x.urun))).size > 1;
  const secim = belirsiz ? ilk : (gucluler[0] ?? ilk);

  if (tamAd) return [{ urun: tamAd, guven: 1 }, ...adaylar.filter((x) => x.urun !== tamAd).map((x) => ({ urun: x.urun, guven: 0.5 }))];

  // Seçim listesinde her etken+güç bileşimi bir kez görünür (yüzlerce marka değil, gerçek seçenekler).
  const gorulen = new Set<string>();
  return [secim, ...adaylar]
    .filter((x) => !gorulen.has(imza(x.urun)) && !!gorulen.add(imza(x.urun)))
    .map((x, i) => {
      let guven = x.adPuani * (i === 0 && !belirsiz ? 1 : 0.85);
      if (x.gucCelisir) guven *= 0.85;
      if (yabanci) guven *= 0.85;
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
