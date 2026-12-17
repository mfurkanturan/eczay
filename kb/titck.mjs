// TİTCK "E-Reçete İlaç Listesi" (xlsx) okuyucusu. Hem tarayıcıda hem Node'da çalışır; dosya sistemi kullanmaz.
// Listenin kendisi depoda TUTULMAZ: kullanıcı dosyayı kendisi indirip yükler.

/** xlsx bir zip'tir; merkezi dizinden okunur. `ac`, ham deflate verisini açar. */
async function zipOku(buf, ac) {
  const v = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  let son = buf.length - 22;
  while (son >= 0 && v.getUint32(son, true) !== 0x06054b50) son--;
  if (son < 0) throw new Error("Bu bir Excel (.xlsx) dosyası değil.");
  const metinle = new TextDecoder();
  const dosyalar = new Map();
  let p = v.getUint32(son + 16, true);
  for (let i = 0; i < v.getUint16(son + 10, true); i++) {
    const yontem = v.getUint16(p + 10, true), boyut = v.getUint32(p + 20, true), adBoy = v.getUint16(p + 28, true);
    const ekBoy = v.getUint16(p + 30, true), notBoy = v.getUint16(p + 32, true), yerel = v.getUint32(p + 42, true);
    const ad = metinle.decode(buf.subarray(p + 46, p + 46 + adBoy));
    const bas = yerel + 30 + v.getUint16(yerel + 26, true) + v.getUint16(yerel + 28, true);
    const veri = buf.subarray(bas, bas + boyut);
    dosyalar.set(ad, async () => metinle.decode(yontem === 8 ? await ac(veri) : veri));
    p += 46 + adBoy + ekBoy + notBoy;
  }
  return dosyalar;
}

const xmlCoz = (s) =>
  s.replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, "&");
const metin = (s) => xmlCoz([...s.matchAll(/<t(?:\s[^>]*)?>([^<]*)<\/t>/g)].map((m) => m[1]).join(""));

/** İlk sayfanın (aktif ürünler) satırları, sütun harfiyle. */
export async function satirlariOku(buf, ac) {
  const z = await zipOku(buf, ac);
  const metinler = z.get("xl/sharedStrings.xml"), ilk = z.get("xl/worksheets/sheet1.xml");
  if (!metinler || !ilk) throw new Error("Excel dosyasının biçimi beklenenden farklı.");
  const ortak = [...(await metinler()).matchAll(/<si>(.*?)<\/si>/gs)].map((m) => metin(m[1]));
  return [...(await ilk()).matchAll(/<row[^>]*>(.*?)<\/row>/gs)].map((r) => {
    const h = {};
    for (const [, sutun, nitelik, ic = ""] of r[1].matchAll(/<c r="([A-Z]+)\d+"([^>]*?)(?:\/>|>(.*?)<\/c>)/gs)) {
      const d = ic.match(/<v>(.*?)<\/v>/s)?.[1];
      h[sutun] = nitelik.includes('t="s"') ? ortak[Number(d)] : nitelik.includes('t="inlineStr"') ? metin(ic) : xmlCoz(d ?? "");
    }
    return h;
  });
}

const temizle = (s) => (s ?? "").replace(/\s+/g, " ").trim();
const buyuk = (s) => s.toLocaleUpperCase("tr-TR").replace(/İ/g, "I");

/** ATC adı karşılaştırması: listede "combinati̇ons", "ıx" gibi yazımlar var. */
const sade = (s) => s.toLowerCase().replace(/\u0307/g, "").replace(/ı/g, "i").replace(/\s+/g, " ").trim();
// "with" bilerek yok: "antacids with sodium bicarbonate" gibi adlar tek etkenli ürünlerde kullanılıyor.
const KOMBINE = /\band\b|,|\+|combination/;

/**
 * Ürün adından birim güç (mg). Yalnızca tek etkenli ve adında tek güç yazan ürünlerde döner:
 * katı biçimler, saşe (saşe başına) ve enjeksiyonluk toz flakon/ampul (flakon başına).
 * Emin olunamayan her durumda 0: yanlış güç, yanlış karar demektir.
 */
export function gucOku(ad, atcAdi) {
  let s = buyuk(ad);
  if (KOMBINE.test(sade(atcAdi))) return 0;
  const sase = /\bSASE\b/.test(s);
  const tozFlakon = /FLAKON|AMPUL/.test(s) && /\bTOZ|LIYOFILIZE/.test(s) && /\b(IV|IM|I\.V|I\.M|ENJ|INF)/.test(s) && !/\bORAL\b|\bDOZ\b/.test(s);
  // Saşe ve tozda "çözelti hazırlamak için" ifadesi sıvı ürün demek değildir.
  if (sase || tozFlakon) s = s.replace(/(COZELTI|SUSPANSIYON)/g, "");
  if (tozFlakon) s = s.replace(/FLAKON|AMPUL/g, "");
  if (/\bML\b|\d\s*ML\b|SURUP|DAMLA|FLAKON|AMPUL|KREM|MERHEM|POMAD|POMAT|LOSYON|SAMPUAN|GARGARA|\bJEL(?!ATIN)|SPREY|SUSPANSIYON|COZELTI|%/.test(s)) return 0;
  const bulunan = [...s.matchAll(/(\d+(?:[.,]\d+)?)\s*(MG|MCG|MIKROGRAM|G|GR)(?![A-ZĞÜŞÖÇ])/g)];
  if (bulunan.length !== 1) return 0;
  const m = bulunan[0];
  if (/^\s*\//.test(s.slice(m.index + m[0].length)) || /\d\s*\/\s*$/.test(s.slice(0, m.index))) return 0;
  const ham = m[1];
  const sayi = Number(/^\d{1,3}\.\d{3}$/.test(ham) ? ham.replace(".", "") : ham.replace(",", "."));
  const gram = m[2] === "G" || m[2] === "GR";
  // 10 g üstü "G" doz değildir: iğne ucu kalınlığı (31G) veya paket ağırlığı (400 G mama, 40 GR tüp).
  if (gram && sayi > 10) return 0;
  const carpan = m[2] === "MG" ? 1 : gram ? 1000 : 0.001;
  return Number((sayi * carpan).toFixed(6));
}

/** Yerel etkili gruplar: kombine ürün bu gruptaysa bileşen aynı gruptaki koduyla, değilse sistemik koduyla aranır. */
const YEREL = /^(A01|A07|C05|D|G01|M02|R01|R02|R03|S)/;

/**
 * Kombine ürünün bileşen adları; kombine değilse null. Aşı, immünglobulin ve pıhtılaşma faktörlerinin
 * adındaki virgüller bileşen ayırmaz.
 */
export function bilesenAyir(atc, atcAdi) {
  if (/^(J06|J07|B02BD)/.test(atc)) return null;
  const s = sade(atcAdi).replace(/\([^)]*\)/g, "").replace(/\band\/or\b/g, "and");
  if (!KOMBINE.test(s)) return null;
  return s.split(/,|\+|\bin combination with\b|\band\b/).map((x) => x.trim()).filter(Boolean);
}

/**
 * Listede tek başına ürünü olmayan bileşenlerin WHO ATC kodları (elle girildi, uzman kontrolü bekliyor).
 * Yalnızca adı açıkça bir maddeyi gösterenler; "diuretics", "combinations" gibi sınıf adları tahmin edilmez.
 */
const ELLE_KOD = {
  hydrochlorothiazide: ["C03AA03"], salmeterol: ["R03AC12"], levodopa: ["N04BA01"], ethinylestradiol: ["G03CA01"],
  beclometasone: ["R03BA01", "R01AD01", "D07AC15"], sulfamethoxazole: ["J01EC01"], trimethoprim: ["J01EA01"],
  codeine: ["R05DA04"], emtricitabine: ["J05AF09"], articaine: ["N01BB08"], piperacillin: ["J01CA12"],
  "fluticasone furoate": ["R01AD12", "R03BA09"], "umeclidinium bromide": ["R03BB07"], terbutaline: ["R03AC03", "R03CC03"],
  meclozine: ["R06AE05"], ergotamine: ["N02CA02"], sofosbuvir: ["J05AP08"], repaglinide: ["A10BX02"],
  lixisenatide: ["A10BX10"], buprenorphine: ["N02AE01"], heparin: ["B01AB01"],
};

/** Bileşen adı → kombine ürünün uygulama yoluna uyan tekli ATC kodları. */
export function bilesenKodlari(atc, parca, tekli) {
  const yerel = atc.match(YEREL)?.[1];
  return [...(tekli.get(parca) ?? ELLE_KOD[parca] ?? [])].filter((k) => (yerel ? k.startsWith(yerel) : !YEREL.test(k))).sort();
}

/** Kurallarda adı geçen etkenlerin Türkçe yazımı (listede adlar İngilizce). */
const TURKCE = {
  C10AA03: "pravastatin", C10AA04: "fluvastatin", B01AC04: "klopidogrel", B01AF01: "rivaroksaban", B01AF02: "apiksaban",
  B01AF03: "edoksaban", B01AE07: "dabigatran", A10BH01: "sitagliptin", A10BH02: "vildagliptin", A10BH03: "saksagliptin",
  A10BK01: "dapagliflozin", A10BK03: "empagliflozin", J01FA10: "azitromisin",
};

export function derle(satirlar, ornekUrunler) {
  const turkce = { ...TURKCE };
  for (const u of ornekUrunler) for (const e of u.etkenler) turkce[e.atc] = e.ad;
  const bas = satirlar.findIndex((r) => r.A === "İlaç Adı" && r.B === "Barkod" && r.C === "ATC Kodu");
  if (bas < 0) throw new Error("Başlık satırı bulunamadı: bu TİTCK ilaç listesi değil ya da biçimi değişmiş.");
  const urunSatirlari = satirlar.slice(bas + 1).flatMap((r) => {
    const [ad, barkod, atc, atcAdi] = [temizle(r.A), temizle(r.B), temizle(r.C).toUpperCase(), temizle(r.D)];
    return ad && barkod && /^[A-Z]\d{2}/.test(atc) ? [{ ad, barkod, atc, atcAdi }] : [];
  });
  // Bileşenlerin ATC kodu, listedeki tek etkenli ürünlerin ad → ATC eşlemesinden türetilir.
  const tekli = new Map();
  for (const { atc, atcAdi } of urunSatirlari) {
    if (atc.length !== 7 || bilesenAyir(atc, atcAdi)) continue;
    const anahtar = sade(atcAdi);
    if (!tekli.has(anahtar)) tekli.set(anahtar, new Set());
    tekli.get(anahtar).add(atc);
  }
  return urunSatirlari.map(({ ad, barkod, atc, atcAdi }) => {
    const satir = [barkod, ad, atc, turkce[atc] ?? atcAdi.toLowerCase(), gucOku(ad, atcAdi)];
    const parcalar = bilesenAyir(atc, atcAdi);
    if (!parcalar) return satir;
    const bilesenler = parcalar.map((parca) => {
      const kodlar = bilesenKodlari(atc, parca, tekli);
      return [kodlar.map((k) => turkce[k]).find(Boolean) ?? parca, kodlar];
    });
    return [...satir, bilesenler];
  });
}

/** derle() satırlarını motorun ürün kaydına çevirir. */
export function urunlereCevir(satirlar) {
  return satirlar.map(([barkod, ad, atc, etken, mg, bilesenler], sira) => ({
    id: `T${sira}`, ad, barkod, form: "", etkenler: [{ ad: etken, atc, miktarMg: mg }],
    ...(bilesenler ? { bilesenler: bilesenler.map(([b, kodlar]) => ({ ad: b, atc: kodlar })) } : {}),
  }));
}
